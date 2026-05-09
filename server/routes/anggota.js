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

// Helper insert alamat
const insertAlamat = async (client, anggotaId, data, type) => {
  await client.query(
    `INSERT INTO alamat 
      (anggota_id, alamat_type, alamat_lengkap, provinsi, kota, kecamatan, kelurahan, rt, rw, kodepos, ownership_status, created_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
    [
      anggotaId,
      type, // "KTP" atau "DOMISILI"
      data.alamat_lengkap,
      data.provinsi,
      data.kota,
      data.kecamatan,
      data.kelurahan,
      data.rt,
      data.rw,
      data.kodepos,
      data.ownership_status,
      data.created_by,
    ]
  );
};

// Endpoint untuk bundle identitas
// ... (Helper insertAlamat tetap sama)

router.post("/identitas", async (req, res) => {
  // Gunakan let karena kita mungkin perlu memanipulasi objeknya
  let { 
    anggota, 
    pasangan, 
    alamat, 
    sameAddress, 
    kontak_darurat, 
    pekerjaan 
  } = req.body;
  
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Insert anggota
    const anggotaRes = await client.query(
      `INSERT INTO anggota 
        (anggota_ktp, anggota_nama, jeniskelamin, tempatlahir, tanggallahir, statuspernikahan, notelp, email, is_active, created_by) 
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING anggota_id`,
      [
        anggota.anggota_ktp,
        anggota.anggota_nama,
        anggota.jeniskelamin,
        anggota.tempatlahir,
        anggota.tanggallahir,
        anggota.statuspernikahan,
        anggota.notelp,
        anggota.email,
        anggota.is_active ?? true,
        anggota.created_by,
      ]
    );
    const anggotaId = anggotaRes.rows[0].anggota_id;

    // 2. Insert pasangan (Hanya jika status MENIKAH dan data ada)
    if (anggota.statuspernikahan === "MENIKAH" && pasangan && pasangan.pasangan_nama) {
      await client.query(
        `INSERT INTO pasangan (anggota_id, pasangan_ktp, pasangan_nama, pasangan_pekerjaan, notelp, created_by)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [
          anggotaId,
          pasangan.pasangan_ktp || null,
          pasangan.pasangan_nama,
          pasangan.pasangan_pekerjaan || null,
          pasangan.notelp || null,
          pasangan.created_by || anggota.created_by,
        ]
      );
    }

    // 3. Insert alamat KTP
    if (alamat?.ktp) {
      await insertAlamat(client, anggotaId, alamat.ktp, "KTP");
    }

    // 4. Insert alamat domisili (Selalu insert baik sama atau beda)
    if (alamat?.domisili) {
      await insertAlamat(client, anggotaId, alamat.domisili, "DOMISILI");
    }

    // 5. Insert kontak darurat
    if (kontak_darurat && kontak_darurat.kontak_nama) {
        await client.query(
          `INSERT INTO kontak_darurat (anggota_id, kontak_nama, relationship, notelp, created_by)
           VALUES ($1,$2,$3,$4,$5)`,
          [
            anggotaId,
            kontak_darurat.kontak_nama,
            kontak_darurat.relationship,
            kontak_darurat.notelp || null,
            kontak_darurat.created_by || anggota.created_by,
          ]
        );
    }

    // 6. Insert pekerjaan
    if (pekerjaan && pekerjaan.jabatan) {
        await client.query(
          `INSERT INTO pekerjaan (anggota_id, jabatan, perusahaan_nama, perusahaan_alamat, gaji_bulanan, mulai_bekerja, created_by)
           VALUES ($1,$2,$3,$4,$5,$6,$7)`,
          [
            anggotaId,
            pekerjaan.jabatan,
            pekerjaan.perusahaan_nama,
            pekerjaan.perusahaan_alamat || null,
            pekerjaan.gaji_bulanan || 0,
            pekerjaan.mulai_bekerja || null,
            pekerjaan.created_by || anggota.created_by,
          ]
        );
    }

    await client.query("COMMIT");
    res.json({ message: "Bundle identitas berhasil disimpan", anggota_id: anggotaId });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("DATABASE ERROR:", err.hint || err.message); 
    res.status(500).json({ error: "Gagal simpan identitas: " + err.message });
  } finally {
    client.release();
  }
});

// ==========================
// Endpoint dropdown kodepos
// ==========================
router.get("/kodepos/provinsi", async (req, res) => {
  const result = await pool.query("SELECT DISTINCT provinsi FROM kodepos ORDER BY provinsi");
  console.log("provinsi query result:", result.rows);
  res.json(result.rows.map(r => r.provinsi));
});

router.get("/kodepos/kota", async (req, res) => {
  const { provinsi } = req.query;
  const result = await pool.query("SELECT DISTINCT kota FROM kodepos WHERE provinsi=$1 ORDER BY kota", [provinsi]);
  res.json(result.rows.map(r => r.kota));
});

router.get("/kodepos/kecamatan", async (req, res) => {
  const { kota } = req.query;
  const result = await pool.query("SELECT DISTINCT kecamatan FROM kodepos WHERE kota=$1 ORDER BY kecamatan", [kota]);
  res.json(result.rows.map(r => r.kecamatan));
});

router.get("/kodepos/kelurahan", async (req, res) => {
  const { kecamatan } = req.query;
  const result = await pool.query("SELECT DISTINCT kelurahan FROM kodepos WHERE kecamatan=$1 ORDER BY kelurahan", [kecamatan]);
  res.json(result.rows.map(r => r.kelurahan));
});

router.get("/kodepos/kodepos", async (req, res) => {
  const { kelurahan } = req.query;
  const result = await pool.query("SELECT kodepos FROM kodepos WHERE kelurahan=$1 LIMIT 1", [kelurahan]);
  res.json(result.rows);
});

export default router;
