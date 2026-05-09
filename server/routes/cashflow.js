router.post("/disburse", authenticateToken, async (req, res) => {
  const { kredit_id, jumlah_cair, cabang_id, keterangan } = req.body;
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Masukkan ke tabel Cashflow
    await client.query(
      `INSERT INTO cashflow (cabang_id, kredit_id, tipe_transaksi, jumlah, keterangan, created_by)
       VALUES ($1, $2, 'PENCAIRAN', $3, $4, $5)`,
      [cabang_id, kredit_id, jumlah_cair, keterangan, req.user.user_id]
    );

    // 2. Update status kredit jadi CAIR (Active)
    await client.query(
      "UPDATE kredit SET kredit_status = 'CAIR', kredit_mulai = CURRENT_DATE WHERE kredit_id = $1",
      [kredit_id]
    );

    await client.query("COMMIT");
    res.json({ message: "Pencairan Berhasil & Cashflow Tercatat" });
  } catch (err) {
    await client.query("ROLLBACK");
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});