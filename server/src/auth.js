import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import pool from "./db.js";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  path: "/",
};

export function issueSession(res, user) {
  const token = jwt.sign(
    { sub: user.id, role: user.role },
    process.env.SESSION_SECRET,
    { expiresIn: "12h", issuer: "gamo-tourism" },
  );
  res.cookie("gamo_session", token, { ...cookieOptions, maxAge: 12 * 60 * 60 * 1000 });
}

export function clearSession(res) {
  res.clearCookie("gamo_session", cookieOptions);
}

export async function requireUser(req, res, next) {
  const token = req.cookies.gamo_session;
  if (!token) return res.status(401).json({ error: "Please sign in to continue." });
  try {
    const claims = jwt.verify(token, process.env.SESSION_SECRET, { issuer: "gamo-tourism" });
    const [users] = await pool.execute(
      "SELECT id, full_name, email, role, account_status FROM users WHERE id = ? LIMIT 1",
      [claims.sub],
    );
    const user = users[0];
    if (!user || user.account_status !== "active") {
      clearSession(res);
      return res.status(401).json({ error: "This account is unavailable." });
    }
    req.user = user;
    return next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      clearSession(res);
      return res.status(401).json({ error: "Your session has expired. Please sign in again." });
    }
    return next(error);
  }
}

export function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ error: "You do not have permission to perform this action." });
    }
    return next();
  };
}

export function issueCsrfToken(res) {
  const token = crypto.randomBytes(32).toString("hex");
  res.cookie("gamo_csrf", token, {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
  });
  return token;
}

export function verifyCsrf(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  const cookie = req.cookies.gamo_csrf;
  const header = req.get("X-CSRF-Token");
  if (!cookie || !header || cookie.length !== header.length ||
      !crypto.timingSafeEqual(Buffer.from(cookie), Buffer.from(header))) {
    return res.status(403).json({ error: "Your request could not be verified. Refresh and try again." });
  }
  return next();
}
