// routes/bundel3.js
import express from "express";
import pool from "../db.js"; // Gue asumsikan lo pakai file db.js yang sudah ada pool-nya

const router = express.Router();

router.post("/", async (req, res) => {
  const { anggota_id, bankbpjs, kredit } = req.body;
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Logika Perhitungan Angsuran & Potongan
    const pinjaman = parseFloat(kredit.pinjaman);
    const tenor = parseInt(kredit.tenor);
    const bunga = parseFloat(kredit.bunga); 
    const agent_id = kredit.agent_id || null;
    
    // Hitung angsuran flat
    const totalBunga = pinjaman * (bunga / 100) * tenor;
    const angsuran = (pinjaman + totalBunga) / tenor;

    // Hitung potongan awal (Sesuai kesepakatan 10%)
    const tabungan = pinjaman * 0.02;
    const asuransi = pinjaman * 0.02;
    const admin = kredit.agen_flag ? pinjaman * 0.05 : pinjaman * 0.06;
    const komisiAgen = kredit.agen_flag ? (pinjaman * 0.01) : 0;
    
    const totalPotongan = tabungan + asuransi + admin + komisiAgen;
    const potonganBersih = pinjaman - totalPotongan;

    // 2. Insert ke bankbpjs
    const bankRes = await client.query(
      `INSERT INTO bankbpjs 
        (anggota_id, bank_nama, nokartuatm, bank_pin, bank_pemilik, banking_saldo,
         no_bpjs, bpjs_pemilik, bpjs_saldo, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING banking_id`,
      [
        anggota_id,
        bankbpjs.bank_nama,
        bankbpjs.nokartuatm,
        bankbpjs.bank_pin,
        bankbpjs.bank_pemilik,
        bankbpjs.banking_saldo,
        bankbpjs.no_bpjs,
        bankbpjs.bpjs_pemilik,
        bankbpjs.bpjs_saldo,
        kredit.created_by,
      ]
    );

    // 3. Insert ke kredit (Sudah termasuk biaya_admin & biaya_asuransi baru)
    const kreditRes = await client.query(
      `INSERT INTO kredit 
        (anggota_id, agent_id, agen_flag, pinjaman, tenor, bunga, angsuran, tujuan,
         biaya_admin, biaya_asuransi, inputer_user_id, survey_date, kredit_status, 
         kredit_mulai, kredit_akhir, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) RETURNING kredit_id`,
      [
        anggota_id, 
        agent_id,
        kredit.agen_flag,
        pinjaman, 
        tenor, 
        bunga, 
        angsuran, 
        kredit.tujuan,
        admin,
        asuransi,
        kredit.inputer_user_id, 
        kredit.survey_date || null,
        'PROSES_SURVEY', // <-- GANTI INI: Status awal saat pertama kali input bundel 3
        kredit.kredit_mulai || null,
        kredit.kredit_akhir || null,
        kredit.created_by
      ]
    );
    const kredit_id = kreditRes.rows[0].kredit_id;

    // 4. Insert ke potongan
    await client.query(
      `INSERT INTO potongan 
        (kredit_id, tabungan_jumlah, asuransi_jumlah, admin_jumlah, komisi_agen_jumlah,
         total_potongan, potongan_bersih, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [
        kredit_id,
        tabungan,
        asuransi,
        admin,
        komisiAgen,
        totalPotongan,
        potonganBersih,
        kredit.created_by,
      ]
    );

    // 5. Insert ke tabungan (Setoran Awal)
    await client.query(
      `INSERT INTO tabungan 
        (anggota_id, kredit_id, tanggal_transaksi, jenis_transaksi, jumlah, saldo, keterangan, created_by)
       VALUES ($1,$2,CURRENT_DATE,$3,$4,$5,$6,$7)`,
      [
        anggota_id,
        kredit_id,
        "setoran",
        tabungan,
        tabungan,
        "Setoran awal dari potongan kredit",
        kredit.created_by,
      ]
    );

    await client.query("COMMIT");
    res.json({
      message: "Bundle 3 berhasil disimpan",
      banking_id: bankRes.rows[0].banking_id,
      kredit_id,
      angsuran,
      potongan: {
        admin,
        asuransi,
        tabungan,
        komisiAgen,
        totalPotongan,
        potonganBersih
      }
    });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Error Bundel 3:", err);
    res.status(500).json({ error: "Gagal simpan Bundle 3", detail: err.message });
  } finally {
    client.release();
  }
});

export default router;