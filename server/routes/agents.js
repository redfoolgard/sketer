import express from "express";
import pkg from "pg";
const { Pool } = pkg;

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "sktr",
  password: "postgres",
  port: 5432,
});

const router = express.Router();

// GET: Mengambil semua daftar agen yang aktif
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT agent_id, nama_agent FROM agents WHERE status = 'ACTIVE' ORDER BY nama_agent ASC"
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Error Get Agents:", err);
    res.status(500).json({ error: "Gagal mengambil daftar agen" });
  }
});

export default router;