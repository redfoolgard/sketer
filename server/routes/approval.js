import express from "express";
import pool from "../db.js"; // Pastikan path ke db.js bener
import multer from "multer";
import path from "path";
import fs from "fs";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// 1. KONFIGURASI MULTER (Untuk Foto Survey)
const uploadDir = "uploads/investigasi/";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    cb(null, `INV-${Date.now()}${path.extname(file.originalname)}`);
  },
});
const upload = multer({ storage });

// --- ROUTES ---

// A. GET: Antrian untuk Analis (Status PROSES_SURVEY)
router.get("/antrian", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT a.anggota_id, a.anggota_nama, k.kredit_id, k.pinjaman 
      FROM anggota a
      JOIN kredit k ON a.anggota_id = k.anggota_id
      LEFT JOIN investigasi_kredit ik ON k.kredit_id = ik.kredit_id
      WHERE ik.kredit_id IS NULL AND k.kredit_status = 'PROSES_SURVEY'
      ORDER BY k.created_date ASC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// B. GET: Monitoring Approval (Untuk Kepala Cabang)
router.get("/monitoring-approval", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        ik.investigasi_id, 
        a.anggota_nama, 
        k.kredit_id, 
        k.pinjaman, 
        k.tenor,
        ik.keputusan_status, -- Sesuai nama kolom di tabel investigasi_kredit lo
        ik.kapasitas_bayar,
        ik.verifikasi_lapangan, 
        ik.catatan_final,
        ik.file_path
      FROM investigasi_kredit ik
      JOIN anggota a ON ik.anggota_id = a.anggota_id
      JOIN kredit k ON ik.kredit_id = k.kredit_id
      WHERE k.kredit_status = 'PENDING_APPROVAL' -- Pastikan di DB statusnya ini!
      ORDER BY ik.created_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error("Error Monitoring:", err.message);
    res.status(500).json({ error: "Gagal mengambil data" });
  }
});

// C. POST: Simpan Investigasi (Analis)
router.post("/", authenticateToken, upload.single("foto_survey"), async (req, res) => {
  const client = await pool.connect();
  try {
    const { anggota_id, kredit_id, bkr, bukti_usaha, verifikasi_lapangan, kapasitas_bayar, keputusan_status, catatan_final } = req.body;
    const investigator_id = req.user.user_id || req.user.id;
    const file_path = req.file ? req.file.path : null;

    await client.query("BEGIN");
    await client.query(
      `INSERT INTO investigasi_kredit 
      (anggota_id, kredit_id, bkr, bukti_usaha, verifikasi_lapangan, kapasitas_bayar, file_path, keputusan_status, catatan_final, investigator_id)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [anggota_id, kredit_id, bkr, bukti_usaha, verifikasi_lapangan, kapasitas_bayar || 0, file_path, keputusan_status, catatan_final, investigator_id]
    );

    await client.query(
      "UPDATE kredit SET kredit_status = 'PENDING_APPROVAL', updated_date = CURRENT_TIMESTAMP WHERE kredit_id = $1",
      [kredit_id]
    );

    await client.query("COMMIT");
    res.status(201).json({ message: "Investigasi berhasil" });
  } catch (err) {
    await client.query("ROLLBACK");
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// D. POST: Decide (Kepala Cabang)
router.post("/decide", authenticateToken, async (req, res) => {
  const { kredit_id, keputusan, catatan } = req.body;
  let statusBaru = keputusan === 'APPROVE' ? 'READY_TO_DISBURSE' : (keputusan === 'RETRY_SURVEY' ? 'PROSES_SURVEY' : 'REJECTED');

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      `UPDATE kredit SET kredit_status = $1, updated_by = $2, updated_date = CURRENT_TIMESTAMP WHERE kredit_id = $3`,
      [statusBaru, req.user.user_id, kredit_id]
    );
    await client.query(
      "INSERT INTO approval_logs (kredit_id, user_id, aksi, catatan) VALUES ($1, $2, $3, $4)",
      [kredit_id, req.user.user_id, keputusan, catatan]
    );
    await client.query("COMMIT");
    res.json({ message: "Keputusan disimpan" });
  } catch (err) {
    await client.query("ROLLBACK");
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

export default router;