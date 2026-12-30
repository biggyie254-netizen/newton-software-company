require("dotenv").config();

const bcrypt = require("bcryptjs");
const pool = require("../config/database");

async function createAdmin() {
  const email = String(process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = String(process.env.ADMIN_PASSWORD || "");

  if (!email || password.length < 12) {
    throw new Error("ADMIN_EMAIL and an ADMIN_PASSWORD with at least 12 characters are required.");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  try {
    await pool.query(
      `INSERT INTO admin_users (email, password_hash)
       VALUES ($1, $2)
       ON CONFLICT (email)
       DO UPDATE SET password_hash = EXCLUDED.password_hash, updated_at = CURRENT_TIMESTAMP`,
      [email, passwordHash]
    );
    console.log(`Admin account is ready for ${email}.`);
  } finally {
    await pool.end();
  }
}

createAdmin().catch((error) => {
  console.error("Admin creation failed:", error.message);
  process.exitCode = 1;
});
