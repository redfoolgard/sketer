import express from "express";
import pkg from "pg";
import multer from "multer";
import path from "path";
import fs from "fs";
import { authenticateToken } from "../middleware/authMiddleware.js";

const { Pool } = pkg;
const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "sktr",
  password: "postgres",
  port: 5432,
});

const router = express.Router();

// --- KONFIGURASI PENYIMPANAN GAMBAR ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "uploads/pencairan";
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "bukti-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({ storage: storage });

/**
 * @route   GET /list
 * @desc    Ambil antrean cair (Join dengan Potongan & BankBPJS)
 */
router.get("/list", authenticateToken, async (req, res) => {
  try {
    const list = await pool.query(`
      SELECT 
        k.kredit_id, 
        a.anggota_nama, 
        k.pinjaman,
        p.potongan_bersih, 
        b.bank_nama, 
        b.nokartuatm, 
        b.bank_pemilik
      FROM kredit k
      JOIN anggota a ON k.anggota_id = a.anggota_id
      JOIN potongan p ON k.kredit_id = p.kredit_id
      LEFT JOIN bankbpjs b ON k.anggota_id = b.anggota_id
      WHERE k.kredit_status = 'READY_TO_DISBURSE'
      ORDER BY k.created_date ASC
    `);
    res.json(list.rows);
  } catch (err) {
    console.error("SQL Error:", err.message);
    res.status(500).json({ error: "Gagal ambil data antrian" });
  }
});

/**
 * @route   POST /execute
 * @desc    Proses pencairan dana + simpan path gambar bukti transfer
 */
router.post("/execute", authenticateToken, upload.single("bukti_transfer"), async (req, res) => {
  // Karena pakai FormData, data ada di req.body, file ada di req.file
  const { 
    kredit_id, 
    jumlah_cair, 
    metode_pencairan, 
    nama_penerima, 
    hubungan_penerima,
    catatan_cair, // Sesuai dengan React tadi
    status_atm_ditahan 
  } = req.body;
  
  const bukti_path = req.file ? req.file.path : null; // Simpan path file jika ada
  const client = await pool.connect();
  
  try {
    await client.query("BEGIN");

    // 1. Simpan ke tabel pencairan_kredit
    await client.query(`
      INSERT INTO pencairan_kredit (
        kredit_id, 
        jumlah_cair, 
        metode_pencairan, 
        nama_penerima, 
        hubungan_penerima, 
        kasir_user_id, 
        catatan_cair, 
        status_atm_ditahan,
        bukti_transfer_path
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    `, [
      kredit_id, 
      jumlah_cair, 
      metode_pencairan, 
      nama_penerima, 
      hubungan_penerima, 
      req.user.id, 
      catatan_cair,
      status_atm_ditahan === 'true', // Handle string 'true' dari FormData
      bukti_path
    ]);

    // 2. Update status kredit jadi ACTIVE
    await client.query(`
      UPDATE kredit 
      SET kredit_status = 'ACTIVE', 
          kredit_mulai = CURRENT_DATE 
      WHERE kredit_id = $1
    `, [kredit_id]);

    await client.query("COMMIT");
    res.json({ message: "Dana berhasil dicairkan!", path: bukti_path });

  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Error Transaction Disbursement:", err.message);
    res.status(500).json({ error: "Gagal memproses pencairan dana" });
  } finally {
    client.release();
  }
});

export default router;