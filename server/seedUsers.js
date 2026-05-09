// server/seedUsers.js
import bcrypt from "bcrypt";
import pool from "./db.js";

const users = [
  { username: "admin", password: "admin", role: "admin", emp: "admin", email: "admin@example.com" },
  { username: "test", password: "test", role: "test", emp: "test", email: "test@example.com" },
  { username: "mkt", password: "pass", role: "marketing", emp: "marketing", email: "marketing@example.com" }
];

const run = async () => {
  for (const u of users) {
    const hash = await bcrypt.hash(u.password, 10);
    await pool.query(
      "INSERT INTO users (username, password_hash, role, emp, email) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash",
      [u.username, hash, u.role, u.emp, u.email]
    );
    console.log(`User ${u.username} berhasil di-hash dan disimpan`);
  }
  process.exit();
};

run();
