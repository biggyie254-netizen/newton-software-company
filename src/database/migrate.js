require("dotenv").config();

const fs = require("node:fs/promises");
const path = require("node:path");
const pool = require("../config/database");

async function migrate() {
  const migrationsDirectory = path.join(__dirname, "migrations");
  const migrationFiles = (await fs.readdir(migrationsDirectory))
    .filter((file) => file.endsWith(".sql"))
    .sort();

  try {
    await pool.query("CREATE EXTENSION IF NOT EXISTS pgcrypto");
    for (const file of migrationFiles) {
      const sql = await fs.readFile(path.join(migrationsDirectory, file), "utf8");
      await pool.query(sql);
    }
    console.log("Database migration completed.");
  } finally {
    await pool.end();
  }
}

migrate().catch((error) => {
  console.error("Database migration failed:", error.message);
  process.exitCode = 1;
});
