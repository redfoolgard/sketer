// server/prospek.js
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

// GET semua prospek
router.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM prospek ORDER BY created_at DESC");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal ambil data prospek" });
  }
});

// POST tambah prospek (status otomatis PENDING)
router.post("/", async (req, res) => {
  const { nama, alamat, no_hp, pekerjaan, tanggal_survey, cabang, agen_flag } = req.body;
  try {
    const agenFlagValue = agen_flag ? 'Y' : 'N';
    const tanggalSurveyISO = new Date(tanggal_survey).toISOString().split("T")[0];

    await pool.query(
      `INSERT INTO prospek (nama, alamat, no_hp, pekerjaan, tanggal_survey, cabang, agen_flag)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [nama, alamat, no_hp, pekerjaan, tanggalSurveyISO, cabang, agenFlagValue]
    );

    res.json({ message: "Prospek berhasil ditambahkan dengan status PENDING" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal tambah prospek" });
  }
});

router.delete("/:id", async (req, res) => {
  console.log("DELETE route hit, id =", req.params.id);
  try {
    await pool.query("DELETE FROM prospek WHERE prospek_id = $1", [req.params.id]);
    res.json({ message: "Prospek berhasil dihapus" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal hapus prospek" });
  }
});


export default router;
