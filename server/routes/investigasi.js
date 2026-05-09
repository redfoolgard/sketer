import express from "express";
import pool from "../db.js";
import multer from "multer";
import path from "path";
import { authenticateToken } from "../middleware/authMiddleware.js"; // SESUAIKAN DENGAN NAMA FILE ASLI
import fs from "fs";

const router = express.Router();

// Pastikan folder upload ada agar tidak error saat simpan file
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

// 1. GET: Antrian (Hanya yang belum ada di tabel investigasi_kredit)
router.get("/antrian", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT a.anggota_id, a.anggota_nama, k.kredit_id, k.pinjaman 
      FROM anggota a
      JOIN kredit k ON a.anggota_id = k.anggota_id
      LEFT JOIN investigasi_kredit ik ON k.kredit_id = ik.kredit_id
      WHERE ik.kredit_id IS NULL  -- Menampilkan yang BELUM diinvestigasi
      ORDER BY k.created_date ASC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error("Error Antrian:", err.message);
    res.status(500).json({ error: "Server Error" });
  }
});

// 2. POST: Simpan Hasil Investigasi
router.post("/", authenticateToken, upload.single("foto_survey"), async (req, res) => {
  const client = await pool.connect();
  try {
    const {
      anggota_id,
      kredit_id,
      bkr,
      bukti_usaha,
      verifikasi_lapangan,
      kapasitas_bayar,
      keputusan_status,
      catatan_final
    } = req.body;

    // Ambil investigator_id dari token (Pastikan middleware auth set req.user)
    const investigator_id = req.user.user_id || req.user.id; 
    const file_path = req.file ? req.file.path : null;

    await client.query("BEGIN");

    // Simpan ke tabel investigasi_kredit (Sesuai CREATE TABLE lo)
    const result = await client.query(
      `INSERT INTO investigasi_kredit 
      (anggota_id, kredit_id, bkr, bukti_usaha, verifikasi_lapangan, kapasitas_bayar, file_path, keputusan_status, catatan_final, investigator_id)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
      [
        anggota_id, 
        kredit_id, 
        bkr, 
        bukti_usaha, 
        verifikasi_lapangan, 
        kapasitas_bayar || 0, 
        file_path, 
        keputusan_status || 'PENDING', 
        catatan_final, 
        investigator_id
      ]
    );

    // Update updated_date di tabel kredit (opsional)
    await client.query(
  "UPDATE kredit SET kredit_status = 'PENDING_APPROVAL', updated_date = CURRENT_TIMESTAMP WHERE kredit_id = $1",
  [kredit_id]
);

    await client.query("COMMIT");
    res.status(201).json({ 
      message: "Investigasi berhasil disimpan", 
      data: result.rows[0] 
    });

  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Error POST Investigasi:", err.message);
    res.status(500).json({ error: "Gagal menyimpan data investigasi" });
  } finally {
    client.release();
  }
});

// 3. GET: Monitoring Approval (Untuk Kepala Cabang)
router.get("/monitoring-approval", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        ik.investigasi_id, 
        a.anggota_nama, 
        k.kredit_id, 
        k.pinjaman, 
        k.tenor,
        ik.keputusan_status, 
        ik.kapasitas_bayar,
        ik.verifikasi_lapangan, 
        ik.catatan_final,
        ik.file_path,
        ik.bkr,
        ik.bukti_usaha
      FROM investigasi_kredit ik
      JOIN anggota a ON ik.anggota_id = a.anggota_id
      JOIN kredit k ON ik.kredit_id = k.kredit_id
      WHERE k.kredit_status = 'PENDING_APPROVAL'
      ORDER BY ik.created_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error("Error Monitoring:", err.message);
    res.status(500).json({ error: "Gagal mengambil data monitoring" });
  }
});

// 4. POST: Decide (Keputusan Kepala Cabang)
router.post("/decide", authenticateToken, async (req, res) => {
  const { kredit_id, keputusan, catatan } = req.body; 
  
  // Mapping keputusan ke status di tabel kredit
  let statusBaru;
  if (keputusan === 'APPROVE') statusBaru = 'READY_TO_DISBURSE';
  else if (keputusan === 'RETRY_SURVEY') statusBaru = 'PROSES_SURVEY';
  else statusBaru = 'REJECTED';

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Update status di tabel kredit sesuai skema VARCHAR(30) lo
    await client.query(
      `UPDATE kredit SET 
       kredit_status = $1, 
       updated_by = $2, 
       updated_date = CURRENT_TIMESTAMP 
       WHERE kredit_id = $3`,
      [statusBaru, req.user.user_id, kredit_id]
    );

  
    await client.query("COMMIT");
    res.json({ message: `Keputusan berhasil disimpan sebagai ${statusBaru}` });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Error Decide:", err.message);
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// GET: History Workflow per Kredit ID
router.get("/history/:kredit_id", authenticateToken, async (req, res) => {
  try {
    const { kredit_id } = req.params;
    const result = await pool.query(`
      SELECT 
        k.kredit_id, k.kredit_status, k.created_date as tgl_input,
        ik.investigasi_id, ik.created_at as tgl_investigasi, ik.keputusan_status as status_inv, 
        ik.catatan_final, ik.investigator_id,
        u.username as nama_investigator
      FROM kredit k
      LEFT JOIN investigasi_kredit ik ON k.kredit_id = ik.kredit_id
      LEFT JOIN users u ON ik.investigator_id = u.user_id
      WHERE k.kredit_id = $1
    `, [kredit_id]);

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. GET: Detail Workflow untuk History
router.get("/workflow/:id", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        k.kredit_id, 
        k.kredit_status, 
        a.anggota_nama,
        ik.keputusan_status as rca_status, 
        ik.catatan_final as rca_note,
        u.username as investigator_name,
        ik.created_at as rca_date
      FROM kredit k
      JOIN anggota a ON k.anggota_id = a.anggota_id
      LEFT JOIN investigasi_kredit ik ON k.kredit_id = ik.kredit_id
      LEFT JOIN users u ON ik.investigator_id = u.user_id
      WHERE k.kredit_id = $1
    `, [req.params.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Data kredit tidak ditemukan" });
    }

    const row = result.rows[0];
    
    // Mapping Status APR (Approval) berdasarkan status di tabel kredit
    let apr_status = 'WAITING';
    if (['READY_TO_DISBURSE', 'ACTIVE'].includes(row.kredit_status)) {
      apr_status = 'APPROVED';
    } else if (row.kredit_status === 'REJECTED') {
      apr_status = 'REJECTED';
    } else if (row.kredit_status === 'PENDING_APPROVAL') {
      apr_status = 'PENDING';
    }

    res.json({
      anggota_nama: row.anggota_nama,
      rca_status: row.rca_status || 'PROSES',
      rca_note: row.rca_note,
      investigator_name: row.investigator_name,
      rca_date: row.rca_date,
      apr_status: apr_status,
      kredit_status: row.kredit_status
    });
  } catch (err) {
    console.error("Workflow Error:", err.message);
    res.status(500).json({ error: "Server Error" });
  }
});

export default router;