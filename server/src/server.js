import "dotenv/config";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";
import multer from "multer";
import bcrypt from "bcryptjs";
import pool from "./db.js";
import { clearSession, issueCsrfToken, issueSession, requireRole, requireUser, verifyCsrf } from "./auth.js";

if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
  throw new Error("SESSION_SECRET must be set to at least 32 characters.");
}

const app = express();
const port = Number(process.env.PORT || 3001);
const uploadsDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../uploads");
const clientBuildDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../client/dist");
const clientIndexPath = path.join(clientBuildDirectory, "index.html");
const hasClientBuild = existsSync(clientIndexPath);
mkdirSync(uploadsDirectory, { recursive: true });

if (hasClientBuild) app.use(express.static(clientBuildDirectory));

const testimonialPhotoStorage = multer.diskStorage({
  destination: uploadsDirectory,
  filename: (_req, file, callback) => {
    const extensions = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };
    callback(null, `${randomBytes(24).toString("hex")}${extensions[file.mimetype] || ""}`);
  },
});
const testimonialPhotoUpload = multer({
  storage: testimonialPhotoStorage,
  limits: { fileSize: 3 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      return callback(new Error("Upload a JPG, PNG, or WebP image."));
    }
    return callback(null, true);
  },
});

app.disable("x-powered-by");
app.use(helmet());
app.use("/uploads", express.static(uploadsDirectory, { dotfiles: "deny", index: false, maxAge: "1d" }));
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  credentials: true,
}));
app.use(express.json({ limit: "64kb" }));
app.use(cookieParser());
app.use(verifyCsrf);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many sign-in attempts. Please wait and try again." },
});

app.get("/api/health", async (_req, res, next) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch (error) {
    next(error);
  }
});

app.get("/api/auth/csrf", (_req, res) => {
  res.json({ csrfToken: issueCsrfToken(res) });
});

app.post("/api/auth/register", authLimiter, async (req, res, next) => {
  let connection;
  let transactionStarted = false;
  try {
    const fullName = typeof req.body.fullName === "string" ? req.body.fullName.trim() : "";
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";
    const phone = typeof req.body.phone === "string" ? req.body.phone.trim() : null;
    if (fullName.length < 2 || fullName.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        email.length > 190 || password.length < 10 || password.length > 128) {
      return res.status(400).json({ error: "Enter a valid name, email, and password (10–128 characters)." });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    connection = await pool.connect();
    await connection.query("BEGIN");
    transactionStarted = true;
    const result = await connection.query(
      "INSERT INTO users (full_name, email, password_hash, role) VALUES ($1, $2, $3, 'visitor') RETURNING id",
      [fullName, email, passwordHash],
    );
    const userId = result.rows[0].id;
    await connection.query(
      "INSERT INTO visitor_profiles (user_id, phone) VALUES ($1, $2)",
      [userId, phone || null],
    );
    await connection.query("COMMIT");
    transactionStarted = false;
    const user = { id: userId, full_name: fullName, email, role: "visitor" };
    issueSession(res, user);
    res.status(201).json({ user });
  } catch (error) {
    if (connection && transactionStarted) await connection.query("ROLLBACK");
    if (error.code === "23505") return res.status(409).json({ error: "An account with that email already exists." });
    next(error);
  } finally {
    if (connection) connection.release();
  }
});

app.post("/api/auth/login", authLimiter, async (req, res, next) => {
  try {
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";
    const { rows } = await pool.query(
      "SELECT id, full_name, email, password_hash, role, account_status FROM users WHERE email = $1 LIMIT 1",
      [email],
    );
    const user = rows[0];
    if (!user || user.account_status !== "active" || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: "Email or password is incorrect." });
    }
    delete user.password_hash;
    issueSession(res, user);
    res.json({ user });
  } catch (error) {
    next(error);
  }
});

app.post("/api/auth/logout", (req, res) => {
  clearSession(res);
  res.clearCookie("gamo_csrf", { path: "/", sameSite: "strict", secure: process.env.NODE_ENV === "production" });
  res.status(204).end();
});

app.get("/api/auth/me", requireUser, (req, res) => {
  res.json({ user: req.user });
});

app.patch("/api/auth/profile", requireUser, async (req, res, next) => {
  try {
    const fullName = typeof req.body.fullName === "string" ? req.body.fullName.trim() : "";
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const currentPassword = typeof req.body.currentPassword === "string" ? req.body.currentPassword : "";
    const newPassword = typeof req.body.newPassword === "string" ? req.body.newPassword : "";
    if (fullName.length < 2 || fullName.length > 120 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 190 ||
        currentPassword.length < 1 || newPassword.length > 128 ||
        (newPassword.length > 0 && newPassword.length < 10)) {
      return res.status(400).json({ error: "Enter a valid name, email, current password, and optional new password (10–128 characters)." });
    }

    const { rows } = await pool.query(
      "SELECT password_hash FROM users WHERE id = $1 LIMIT 1",
      [req.user.id],
    );
    if (!rows[0] || !(await bcrypt.compare(currentPassword, rows[0].password_hash))) {
      return res.status(401).json({ error: "Your current password is incorrect." });
    }

    const passwordHash = newPassword ? await bcrypt.hash(newPassword, 12) : null;
    if (passwordHash) {
      await pool.query(
        "UPDATE users SET full_name = $1, email = $2, password_hash = $3 WHERE id = $4",
        [fullName, email, passwordHash, req.user.id],
      );
    } else {
      await pool.query(
        "UPDATE users SET full_name = $1, email = $2 WHERE id = $3",
        [fullName, email, req.user.id],
      );
    }
    res.json({ user: { id: req.user.id, full_name: fullName, email, role: req.user.role } });
  } catch (error) {
    if (error.code === "23505") return res.status(409).json({ error: "That email address is already in use." });
    next(error);
  }
});

app.get("/api/destinations", async (req, res, next) => {
  try {
    const search = typeof req.query.search === "string" ? `%${req.query.search.trim()}%` : null;
    const category = typeof req.query.category === "string" ? req.query.category : null;
    const { rows } = await pool.query(
      `SELECT d.id, d.name, d.slug, d.category, d.description, d.region, d.zone, d.woreda,
              d.locality, d.latitude, d.longitude, d.entrance_fee, d.featured, d.main_image
       FROM destinations d
       WHERE d.publication_status = 'published'
         AND ($1::text IS NULL OR d.name ILIKE $2 OR d.zone ILIKE $3 OR d.locality ILIKE $4)
         AND ($5::text IS NULL OR d.category = $6)
       ORDER BY d.featured DESC, d.name ASC`,
      [search, search, search, search, category, category],
    );
    res.json({ destinations: rows });
  } catch (error) {
    next(error);
  }
});

app.get("/api/packages", async (_req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, name, slug, category, short_description, duration_days, price_per_person,
              max_capacity, main_image, publication_status
       FROM tour_packages
       WHERE publication_status = 'published'
       ORDER BY created_at DESC`,
    );
    res.json({ packages: rows });
  } catch (error) {
    next(error);
  }
});

app.get("/api/testimonials", async (_req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, traveler_name AS "travelerName", traveler_image AS "travelerImage",
              experience_name AS "experienceName", testimonial_text AS "testimonialText"
       FROM testimonials
       WHERE is_published = TRUE
       ORDER BY display_order ASC, created_at DESC`,
    );
    res.json({ testimonials: rows });
  } catch (error) {
    next(error);
  }
});

app.get("/api/admin/testimonials", requireUser, requireRole("admin"), async (_req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, traveler_name AS "travelerName", traveler_image AS "travelerImage",
              experience_name AS "experienceName", testimonial_text AS "testimonialText",
              is_published AS "isPublished"
       FROM testimonials
       ORDER BY display_order ASC, created_at DESC`,
    );
    res.json({ testimonials: rows });
  } catch (error) {
    next(error);
  }
});

app.post("/api/admin/testimonials", requireUser, requireRole("admin"), testimonialPhotoUpload.single("photo"), async (req, res, next) => {
  try {
    const travelerName = typeof req.body.travelerName === "string" ? req.body.travelerName.trim() : "";
    const experienceName = typeof req.body.experienceName === "string" ? req.body.experienceName.trim() : "";
    const testimonialText = typeof req.body.testimonialText === "string" ? req.body.testimonialText.trim() : "";
    if (!req.file || travelerName.length < 2 || travelerName.length > 120 ||
        experienceName.length < 2 || experienceName.length > 180 ||
        testimonialText.length < 10 || testimonialText.length > 1500) {
      return res.status(400).json({ error: "Provide a traveler photo, name, destination or package, and testimonial (10–1,500 characters)." });
    }
    const isPublished = req.body.isPublished === "true";
    const result = await pool.query(
      `INSERT INTO testimonials (traveler_name, traveler_image, experience_name, testimonial_text, is_published)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [travelerName, `/uploads/${req.file.filename}`, experienceName, testimonialText, isPublished],
    );
    res.status(201).json({
      testimonial: {
        id: result.rows[0].id,
        travelerName,
        travelerImage: `/uploads/${req.file.filename}`,
        experienceName,
        testimonialText,
        isPublished,
      },
    });
  } catch (error) {
    next(error);
  }
});

app.put("/api/admin/testimonials/:id", requireUser, requireRole("admin"), testimonialPhotoUpload.single("photo"), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const travelerName = typeof req.body.travelerName === "string" ? req.body.travelerName.trim() : "";
    const experienceName = typeof req.body.experienceName === "string" ? req.body.experienceName.trim() : "";
    const testimonialText = typeof req.body.testimonialText === "string" ? req.body.testimonialText.trim() : "";
    if (!Number.isSafeInteger(id) || id < 1 || travelerName.length < 2 || travelerName.length > 120 ||
        experienceName.length < 2 || experienceName.length > 180 ||
        testimonialText.length < 10 || testimonialText.length > 1500 ||
        (req.body.isPublished !== "true" && req.body.isPublished !== "false")) {
      return res.status(400).json({ error: "Check the traveler name, destination or package, testimonial, and visibility." });
    }
    const { rows: existingRows } = await pool.query(
      "SELECT traveler_image FROM testimonials WHERE id = $1 LIMIT 1",
      [id],
    );
    if (!existingRows[0]) return res.status(404).json({ error: "This testimonial was not found." });

    const travelerImage = req.file ? `/uploads/${req.file.filename}` : existingRows[0].traveler_image;
    const isPublished = req.body.isPublished === "true";
    await pool.query(
      `UPDATE testimonials
       SET traveler_name = $1, traveler_image = $2, experience_name = $3, testimonial_text = $4, is_published = $5
       WHERE id = $6`,
      [travelerName, travelerImage, experienceName, testimonialText, isPublished, id],
    );
    res.json({ testimonial: { id, travelerName, travelerImage, experienceName, testimonialText, isPublished } });
  } catch (error) {
    next(error);
  }
});

app.delete("/api/admin/testimonials/:id", requireUser, requireRole("admin"), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) return res.status(400).json({ error: "Invalid testimonial ID." });
    const result = await pool.query("DELETE FROM testimonials WHERE id = $1", [id]);
    if (result.rowCount === 0) return res.status(404).json({ error: "This testimonial was not found." });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.post("/api/contact", authLimiter, async (req, res, next) => {
  try {
    const fullName = typeof req.body.fullName === "string" ? req.body.fullName.trim() : "";
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const subject = typeof req.body.subject === "string" ? req.body.subject.trim() : "";
    const message = typeof req.body.message === "string" ? req.body.message.trim() : "";
    if (fullName.length < 2 || fullName.length > 120 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 190 ||
        subject.length < 3 || subject.length > 180 || message.length < 10 || message.length > 5000) {
      return res.status(400).json({ error: "Please check your name, email, subject, and message." });
    }
    await pool.query(
      "INSERT INTO contact_messages (full_name, email, subject, message) VALUES ($1, $2, $3, $4)",
      [fullName, email, subject, message],
    );
    res.status(201).json({ message: "Your message has been received." });
  } catch (error) {
    next(error);
  }
});

app.get("/api/bookings", requireUser, async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT b.id, b.reference, b.tour_date, b.visitor_count, b.total_amount, b.status,
              b.created_at, p.name AS package_name,
              COALESCE(SUM(pay.amount), 0) AS amount_paid
       FROM bookings b
       JOIN tour_packages p ON p.id = b.package_id
       LEFT JOIN payments pay ON pay.booking_id = b.id AND pay.status = 'verified'
       WHERE b.user_id = $1
       GROUP BY b.id, p.name
       ORDER BY b.created_at DESC`,
      [req.user.id],
    );
    res.json({ bookings: rows });
  } catch (error) {
    next(error);
  }
});

app.post("/api/bookings", requireUser, requireRole("visitor"), async (req, res, next) => {
  let connection;
  let transactionStarted = false;
  try {
    connection = await pool.connect();
    const packageId = Number(req.body.packageId);
    const visitorCount = Number(req.body.visitorCount);
    const tourDate = typeof req.body.tourDate === "string" ? req.body.tourDate : "";
    const specialRequests = typeof req.body.specialRequests === "string" ? req.body.specialRequests.trim() : "";
    const parsedTourDate = /^\d{4}-\d{2}-\d{2}$/.test(tourDate)
      ? new Date(`${tourDate}T00:00:00.000Z`)
      : null;
    if (!Number.isInteger(packageId) || !Number.isInteger(visitorCount) || visitorCount < 1 ||
        visitorCount > 20 || specialRequests.length > 1000 || !parsedTourDate ||
        !Number.isFinite(parsedTourDate.getTime()) || parsedTourDate.toISOString().slice(0, 10) !== tourDate ||
        tourDate < new Date().toISOString().slice(0, 10)) {
      return res.status(400).json({ error: "Check the selected package, date, and visitor count." });
    }
    await connection.query("BEGIN");
    transactionStarted = true;
    const { rows: packages } = await connection.query(
      `SELECT id, price_per_person, max_capacity
       FROM tour_packages WHERE id = $1 AND publication_status = 'published' FOR UPDATE`,
      [packageId],
    );
    const selected = packages[0];
    if (!selected) {
      await connection.query("ROLLBACK");
      transactionStarted = false;
      return res.status(404).json({ error: "This tour package is not available." });
    }
    const { rows: capacityRows } = await connection.query(
      `SELECT COALESCE(SUM(visitor_count), 0) AS reserved
       FROM bookings
       WHERE package_id = $1 AND tour_date = $2 AND status = 'confirmed'`,
      [packageId, tourDate],
    );
    if (Number(capacityRows[0].reserved) + visitorCount > selected.max_capacity) {
      await connection.query("ROLLBACK");
      transactionStarted = false;
      return res.status(409).json({ error: "There are not enough places available for that date." });
    }
    const reference = `GM-${Date.now().toString(36).toUpperCase()}-${randomBytes(3).toString("hex").toUpperCase()}`;
    const total = Number(selected.price_per_person) * visitorCount;
    const result = await connection.query(
      `INSERT INTO bookings
       (reference, user_id, package_id, tour_date, visitor_count, price_per_person, total_amount, special_requests)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
      [reference, req.user.id, packageId, tourDate, visitorCount, selected.price_per_person, total, specialRequests || null],
    );
    await connection.query("COMMIT");
    transactionStarted = false;
    res.status(201).json({ booking: { id: result.rows[0].id, reference, totalAmount: total, status: "pending" } });
  } catch (error) {
    if (connection && transactionStarted) await connection.query("ROLLBACK");
    next(error);
  } finally {
    if (connection) connection.release();
  }
});

app.get("/api/admin/overview", requireUser, requireRole("admin"), async (_req, res, next) => {
  try {
    const { rows: [visitors] } = await pool.query("SELECT COUNT(*)::integer AS total FROM users WHERE role = 'visitor'");
    const { rows: [destinations] } = await pool.query("SELECT COUNT(*)::integer AS total FROM destinations");
    const { rows: [packages] } = await pool.query("SELECT COUNT(*)::integer AS total FROM tour_packages");
    const { rows: [bookings] } = await pool.query(
      `SELECT COUNT(*)::integer AS total,
              COUNT(*) FILTER (WHERE status = 'pending')::integer AS pending,
              COUNT(*) FILTER (WHERE status = 'confirmed')::integer AS confirmed
       FROM bookings`,
    );
    const { rows: [payments] } = await pool.query(
      "SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE status = 'verified'",
    );
    res.json({ visitors: visitors.total, destinations: destinations.total, packages: packages.total, bookings, recordedPayments: payments.total });
  } catch (error) {
    next(error);
  }
});

if (hasClientBuild) {
  app.get("*", (req, res, next) => {
    if (req.path === "/api" || req.path.startsWith("/api/") || req.path === "/uploads" || req.path.startsWith("/uploads/")) {
      return next();
    }
    res.sendFile(clientIndexPath, (error) => {
      if (error) next(error);
    });
  });
}

app.use((error, _req, res, _next) => {
  console.error(error);
  if (error instanceof multer.MulterError) {
    const message = error.code === "LIMIT_FILE_SIZE"
      ? "Traveler photos must be 3 MB or smaller."
      : "Upload one traveler photo at a time.";
    return res.status(400).json({ error: message });
  }
  if (error.message === "Upload a JPG, PNG, or WebP image.") {
    return res.status(400).json({ error: error.message });
  }
  if (error.code === "42P01" || error.code === "3D000" ||
      error.code === "28P01" || error.code === "ECONNREFUSED") {
    return res.status(503).json({ error: "The database is not ready. Check the PostgreSQL connection and run the schema." });
  }
  res.status(500).json({ error: "Something went wrong. Please try again." });
});

app.listen(port, () => {
  console.log(`Omo Tour listening on port ${port}`);
});
