// server/routes/potongan.js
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

// GET semua potongan
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT potongan_id, kredit_id, tabungan_jumlah, asuransi_jumlah, admin_jumlah, komisi_agen_jumlah,
             total_potongan, potongan_bersih,
             created_by, created_date, updated_by, updated_date
      FROM potongan
      ORDER BY created_date DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal ambil data potongan" });
  }
});

// POST tambah potongan
router.post("/", async (req, res) => {
  const {
    kredit_id,
    tabungan_jumlah,
    asuransi_jumlah,
    admin_jumlah,
    komisi_agen_jumlah,
    total_potongan,
    potongan_bersih,
    created_by,
  } = req.body;

  try {
    await pool.query(
      `INSERT INTO potongan 
        (kredit_id, tabungan_jumlah, asuransi_jumlah, admin_jumlah, komisi_agen_jumlah,
         total_potongan, potongan_bersih, created_by, created_date)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,CURRENT_TIMESTAMP)`,
      [
        kredit_id,
        tabungan_jumlah || 0,
        asuransi_jumlah || 0,
        admin_jumlah || 0,
        komisi_agen_jumlah || 0,
        total_potongan || 0,
        potongan_bersih || 0,
        created_by || null,
      ]
    );
    res.json({ message: "Potongan berhasil disimpan" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal simpan potongan" });
  }
});

// PUT update potongan
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const {
    tabungan_jumlah,
    asuransi_jumlah,
    admin_jumlah,
    komisi_agen_jumlah,
    total_potongan,
    potongan_bersih,
    updated_by,
  } = req.body;

  try {
    await pool.query(
      `UPDATE potongan
       SET tabungan_jumlah=$1, asuransi_jumlah=$2, admin_jumlah=$3, komisi_agen_jumlah=$4,
           total_potongan=$5, potongan_bersih=$6,
           updated_by=$7, updated_date=CURRENT_TIMESTAMP
       WHERE potongan_id=$8`,
      [
        tabungan_jumlah || 0,
        asuransi_jumlah || 0,
        admin_jumlah || 0,
        komisi_agen_jumlah || 0,
        total_potongan || 0,
        potongan_bersih || 0,
        updated_by || null,
        id,
      ]
    );
    res.json({ message: "Potongan berhasil diupdate" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal update potongan" });
  }
});

// DELETE potongan
router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query(`DELETE FROM potongan WHERE potongan_id=$1`, [id]);
    res.json({ message: "Potongan berhasil dihapus" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal hapus potongan" });
  }
});

export default router;
