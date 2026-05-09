// server/routes/survey.js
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

// GET prospek yang belum disurvey
router.get("/prospek-belum", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.prospek_id, p.nama
      FROM prospek p
      WHERE NOT EXISTS (
        SELECT 1 FROM survey s WHERE s.prospek_id = p.prospek_id
      )
      ORDER BY p.created_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal ambil prospek belum disurvey" });
  }
});

// POST tambah survey
router.post("/", async (req, res) => {
  const { prospek_id, surveyor_id, agent_id, catatan, hasil } = req.body;
  try {
    await pool.query(
      `INSERT INTO survey (prospek_id, surveyor_id, agent_id, catatan, hasil)
       VALUES ($1, $2, $3, $4, $5)`,
      [prospek_id, surveyor_id, agent_id || null, catatan, hasil]
    );
    res.json({ message: "Survey berhasil disimpan" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal simpan survey" });
  }
});

export default router;
