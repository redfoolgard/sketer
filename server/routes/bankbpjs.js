// server/routes/bankbpjs.js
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

// GET semua data bankbpjs
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT banking_id, anggota_id, bank_nama, nokartuatm, bank_pin, bank_pemilik, banking_saldo,
             no_bpjs, bpjs_pemilik, bpjs_saldo,
             created_by, created_date, updated_by, updated_date
      FROM bankbpjs
      ORDER BY created_date DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal ambil data bankbpjs" });
  }
});

// POST tambah data bankbpjs
router.post("/", async (req, res) => {
  const {
    anggota_id,
    bank_nama,
    nokartuatm,
    bank_pin,
    bank_pemilik,
    banking_saldo,
    no_bpjs,
    bpjs_pemilik,
    bpjs_saldo,
    created_by,
  } = req.body;

  try {
    await pool.query(
      `INSERT INTO bankbpjs 
        (anggota_id, bank_nama, nokartuatm, bank_pin, bank_pemilik, banking_saldo,
         no_bpjs, bpjs_pemilik, bpjs_saldo, created_by, created_date)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,CURRENT_TIMESTAMP)`,
      [
        anggota_id,
        bank_nama,
        nokartuatm || null,
        bank_pin || null,
        bank_pemilik || null,
        banking_saldo || 0,
        no_bpjs || null,
        bpjs_pemilik || null,
        bpjs_saldo || 0,
        created_by || null,
      ]
    );
    res.json({ message: "Data bankbpjs berhasil disimpan" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal simpan data bankbpjs" });
  }
});

// PUT update data bankbpjs
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const {
    bank_nama,
    nokartuatm,
    bank_pin,
    bank_pemilik,
    banking_saldo,
    no_bpjs,
    bpjs_pemilik,
    bpjs_saldo,
    updated_by,
  } = req.body;

  try {
    await pool.query(
      `UPDATE bankbpjs
       SET bank_nama=$1, nokartuatm=$2, bank_pin=$3, bank_pemilik=$4, banking_saldo=$5,
           no_bpjs=$6, bpjs_pemilik=$7, bpjs_saldo=$8,
           updated_by=$9, updated_date=CURRENT_TIMESTAMP
       WHERE banking_id=$10`,
      [
        bank_nama,
        nokartuatm || null,
        bank_pin || null,
        bank_pemilik || null,
        banking_saldo || 0,
        no_bpjs || null,
        bpjs_pemilik || null,
        bpjs_saldo || 0,
        updated_by || null,
        id,
      ]
    );
    res.json({ message: "Data bankbpjs berhasil diupdate" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal update data bankbpjs" });
  }
});

// DELETE data bankbpjs
router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query(`DELETE FROM bankbpjs WHERE banking_id=$1`, [id]);
    res.json({ message: "Data bankbpjs berhasil dihapus" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal hapus data bankbpjs" });
  }
});

export default router;
