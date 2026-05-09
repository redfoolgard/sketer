import express from "express";
import pkg from "pg";
import multer from "multer";

const { Pool } = pkg;

const pool = new Pool({   
  user: "postgres",
  host: "localhost",
  database: "sktr",
  password: "postgres",
  port: 5432, 
});

const router = express.Router();

// konfigurasi multer: simpan file ke folder uploads/
const upload = multer({ dest: "uploads/" });

// Endpoint Bundle 2: otherdata + dokumen
router.post("/", upload.array("files"), async (req, res) => {
  const { anggota_id } = req.body;
  let otherdata;

  try {
    // parse string JSON jadi object
    otherdata = JSON.parse(req.body.otherdata);
  } catch (err) {
    return res.status(400).json({ error: "Format otherdata tidak valid" });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const otherRes = await client.query(
      `INSERT INTO otherdata 
       (anggota_id, purpose_desc, character_desc, capacity_desc, capital_desc,
        collateral_desc, condition_desc, creditcheck_desc, notes, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING other_id`,
      [
        anggota_id,
        otherdata.purpose_desc,
        otherdata.character_desc,
        otherdata.capacity_desc,
        otherdata.capital_desc,
        otherdata.collateral_desc,
        otherdata.condition_desc,
        otherdata.creditcheck_desc,
        otherdata.notes,
        otherdata.created_by,
      ]
    );

    for (const file of req.files) {
      const dokumen_tipe = req.body.dokumen_tipe; // kalau banyak, bisa array
      await client.query(
        `INSERT INTO unggah_dokumen 
         (anggota_id, dokumen_tipe, nama_file, file_path, created_by)
         VALUES ($1,$2,$3,$4,$5)`,
        [anggota_id, dokumen_tipe, file.originalname, file.path, otherdata.created_by]
      );
    }

    await client.query("COMMIT");
    res.json({ message: "Bundle 2 berhasil disimpan", other_id: otherRes.rows[0].other_id });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error(err);
    res.status(500).json({ error: "Gagal simpan bundle 2" });
  } finally {
    client.release();
  }
});


// Ambil detail anggota by id
router.get("/anggotabundel2/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      `SELECT anggota_id, anggota_ktp, anggota_nama, tempatlahir, tanggallahir 
       FROM anggota WHERE anggota_id=$1`,
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Anggota tidak ditemukan" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal ambil data anggota" });
  }
});

export default router;
