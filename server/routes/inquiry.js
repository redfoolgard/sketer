import express from "express";
import pool from "../db.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/kredit-financial/:id", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query(`
      SELECT 
        k.kredit_id, 
        k.pinjaman, 
        k.tenor, 
        k.bunga, 
        k.angsuran,
        k.kredit_status,
        k.kredit_mulai,
        k.agen_flag,
        k.biaya_admin,
        k.biaya_asuransi,
        a.anggota_nama, 
        a.anggota_id -- Ganti nik jadi anggota_id karena nik nggak ada di tabel anggota
      FROM kredit k
      JOIN anggota a ON k.anggota_id = a.anggota_id
      WHERE k.kredit_id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Data tidak ditemukan" });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error("DETEKSI ERROR SQL:", err.message); 
    res.status(500).json({ error: "Backend Error: " + err.message });
  }
});

// 2. GET: Global Inquiry (List Data di Table Utama)
router.get("/global-inquiry", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        k.kredit_id, a.anggota_id, a.anggota_nama,
        al.alamat_lengkap as alamat,
        k.pinjaman, k.kredit_status
      FROM kredit k
      JOIN anggota a ON k.anggota_id = a.anggota_id
      LEFT JOIN alamat al ON a.anggota_id = al.anggota_id AND al.alamat_type = 'KTP'
      ORDER BY k.created_date DESC
      LIMIT 50
    `);
    
    const mappedData = result.rows.map(item => ({
      ...item,
      display_status: item.kredit_status
    }));

    res.json(mappedData);
  } catch (err) {
    console.error("Global Inquiry Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// 3. GET: Detail Workflow/Inquiry Lengkap
router.get("/detail/:id", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        k.*, a.anggota_nama, a.pekerjaan,
        al.alamat_lengkap as alamat_ktp,
        i.bkr, i.verifikasi_lapangan, i.catatan_final as catatan_rca,
        p.tgl_cair, p.nominal_pencairan,
        b.bank_nama, b.norek
      FROM kredit k
      JOIN anggota a ON k.anggota_id = a.anggota_id
      LEFT JOIN alamat al ON a.anggota_id = al.anggota_id AND al.alamat_type = 'KTP'
      LEFT JOIN investigasi_kredit i ON k.kredit_id = i.kredit_id
      LEFT JOIN pencairan_kredit p ON k.kredit_id = p.kredit_id
      LEFT JOIN bank_anggota b ON a.anggota_id = b.anggota_id
      WHERE k.kredit_id = $1
    `, [req.params.id]);

    if (result.rows.length === 0) return res.status(404).json({ error: "Detail tidak ditemukan" });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. GET: Full Profile Anggota (Data Diri + Keluarga + Pekerjaan)
router.get("/anggota-full-profile/:id", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`
      SELECT a.*, p.pasangan_nama, p.pasangan_ktp, p.pasangan_pekerjaan, p.notelp as pasangan_telp,
             pk.jabatan, pk.perusahaan_nama, pk.perusahaan_alamat, pk.gaji_bulanan, pk.mulai_bekerja,
             kd.kontak_nama, kd.relationship, kd.notelp as kontak_telp
      FROM anggota a
      LEFT JOIN pasangan p ON a.anggota_id = p.anggota_id
      LEFT JOIN pekerjaan pk ON a.anggota_id = pk.anggota_id
      LEFT JOIN kontak_darurat kd ON a.anggota_id = kd.anggota_id
      WHERE a.anggota_id = $1
    `, [id]);

    const alamatRes = await pool.query("SELECT * FROM alamat WHERE anggota_id = $1", [id]);

    res.json({
      ...result.rows[0],
      alamat: alamatRes.rows
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Endpoint untuk mengambil detail alamat berdasarkan kredit_id atau anggota_id
router.get("/address-detail/:kredit_id", async (req, res) => {
  const { kredit_id } = req.params;
  try {
    const query = `
      SELECT 
        a.anggota_id, 
        a.anggota_nama,
        -- Alamat KTP
        al_ktp.alamat_lengkap as ktp_jalan,
        al_ktp.provinsi as ktp_provinsi,
        al_ktp.kota as ktp_kota,
        al_ktp.kecamatan as ktp_kecamatan,
        al_ktp.kelurahan as ktp_kelurahan,
        al_ktp.rt as ktp_rt,
        al_ktp.rw as ktp_rw,
        al_ktp.kodepos as ktp_kodepos,
        -- Alamat Domisili
        al_dom.alamat_lengkap as dom_jalan,
        al_dom.provinsi as dom_provinsi,
        al_dom.kota as dom_kota,
        al_dom.kecamatan as dom_kecamatan,
        al_dom.kelurahan as dom_kelurahan,
        al_dom.rt as dom_rt,
        al_dom.rw as dom_rw,
        al_dom.kodepos as dom_kodepos,
        al_dom.ownership_status as dom_status
      FROM kredit k
      JOIN anggota a ON k.anggota_id = a.anggota_id
      LEFT JOIN alamat al_ktp ON a.anggota_id = al_ktp.anggota_id AND al_ktp.alamat_type = 'KTP'
      LEFT JOIN alamat al_dom ON a.anggota_id = al_dom.anggota_id AND al_dom.alamat_type = 'DOMISILI'
      WHERE k.kredit_id = $1;
    `;
    
    const result = await pool.query(query, [kredit_id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Data tidak ditemukan" });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Server Error" });
  }
});

export default router;