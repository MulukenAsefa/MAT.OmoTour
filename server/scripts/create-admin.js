import "dotenv/config";
import bcrypt from "bcryptjs";
import pool from "../src/db.js";

const fullName = process.env.ADMIN_NAME;
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;

if (!fullName || !email || !password || password.length < 12 || password === "change-this-before-use") {
  throw new Error("Set ADMIN_NAME, ADMIN_EMAIL, and a unique ADMIN_PASSWORD (at least 12 characters) in server/.env.");
}

try {
  const passwordHash = await bcrypt.hash(password, 12);
  await pool.execute(
    `INSERT INTO users (full_name, email, password_hash, role)
     VALUES (?, ?, ?, 'admin')
     ON DUPLICATE KEY UPDATE full_name = VALUES(full_name)`,
    [fullName, email, passwordHash],
  );
  console.log(`Admin account ready for ${email}`);
} finally {
  await pool.end();
}
