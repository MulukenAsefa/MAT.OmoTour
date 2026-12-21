import "dotenv/config";
import { readFile } from "node:fs/promises";
import pool from "../src/db.js";

try {
  const schema = await readFile(new URL("../../database/schema.sql", import.meta.url), "utf8");
  const seed = await readFile(new URL("../../database/seed.sql", import.meta.url), "utf8");
  await pool.query(schema);
  await pool.query(seed);
  console.log("PostgreSQL schema and starter catalog are ready.");
} finally {
  await pool.end();
}
