import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useReactToPrint } from "react-to-print";

export default function KreditDetail() {
  const { id } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  
  const [kredit, setKredit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);

  const amortisasiRef = useRef(null);
  const bukuTabunganRef = useRef(null);

  const handlePrintAmortisasi = useReactToPrint({
    contentRef: amortisasiRef,
    documentTitle: `Amortisasi_${kredit?.anggota_nama || id}`,
  });

  const handlePrintBuku = useReactToPrint({
    contentRef: bukuTabunganRef,
    documentTitle: `Buku_${kredit?.anggota_nama || id}`,
    onAfterPrint: () => setSelectedRow(null),
  });

  useEffect(() => {
    const fetchKredit = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/inquiry/kredit-financial/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setKredit(res.data);
      } catch (err) {
        console.error("Fetch Detail Error:", err);
        setError("Gagal memuat data keuangan.");
      } finally {
        setLoading(false);
      }
    };
    fetchKredit();
  }, [id, token]);

  if (loading) return <div className="main-content"><h1>⌛ Memuat Data...</h1></div>;
  if (error) return <div className="main-content"><h1>❌ {error}</h1></div>;
  if (!kredit) return null;

  // --- SINKRONISASI LOGIC FINANSIAL ---
  const plafon = parseFloat(kredit.pinjaman || 0);
  const tenor = parseInt(kredit.tenor || 1);
  const bungaPersen = parseFloat(kredit.bunga || 0);
  
  // Logic Sesuai bundel3.js: Flat Interest
  const totalBungaNominal = Math.round(plafon * (bungaPersen / 100) * tenor);
  const angsuranPerBulan = Math.round((plafon + totalBungaNominal) / tenor);
  const bungaPerBulan = Math.round(totalBungaNominal / tenor);
  const pokokPerBulan = angsuranPerBulan - bungaPerBulan;

  // Potongan Sesuai bundel3.js
  const admin = Math.round(kredit.biaya_admin || 0);
  const asuransi = Math.round(kredit.biaya_asuransi || 0);
  const tabungan = Math.round(plafon * 0.02); // Setoran awal tabungan 2%
  const netTerima = plafon - (admin + asuransi + tabungan);

  const getJatuhTempo = (bulanKe) => {
    // Sinkron dengan BE: pakai kredit_mulai
    const baseDate = kredit.kredit_mulai ? new Date(kredit.kredit_mulai) : new Date();
    baseDate.setMonth(baseDate.getMonth() + bulanKe);
    return baseDate.toLocaleDateString('id-ID', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric' 
    });
  };

  const jadwalAngsuran = [];
  let runningSisa = plafon;

  for (let i = 1; i <= tenor; i++) {
    runningSisa -= pokokPerBulan;
    jadwalAngsuran.push({
      bulan: i,
      tglJatuhTempo: getJatuhTempo(i),
      pokok: pokokPerBulan,
      bunga: bungaPerBulan,
      total: angsuranPerBulan,
      sisa: Math.max(0, Math.round(runningSisa))
    });
  }

  const triggerPrintBuku = (row) => {
    setSelectedRow(row);
    // Delay sedikit agar state selectedRow ter-apply ke DOM sebelum print
    setTimeout(() => {
      if (bukuTabunganRef.current) handlePrintBuku();
    }, 150);
  };

  return (
    <div className="main-content">
      <div className="form-container">
        
        {/* ACTION HEADER */}
        <header className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
          <div>
            <h1 style={{ margin: 0 }}>💰 Management Kredit</h1>
            <p className="text-muted">Debitur: <strong>{kredit.anggota_nama}</strong> | NIK: {kredit.nik}</p>
          </div>
          <div className="action-group">
            <button className="btn-primary" onClick={handlePrintAmortisasi}>🖨️ Cetak Amortisasi</button>
            <button className="btn-outline" onClick={() => navigate(-1)}>⬅️ Kembali</button>
          </div>
        </header>

        <div ref={amortisasiRef} className="print-area-full">
          {/* SUMMARY CARDS */}
          <div className="form-box" style={{ marginBottom: '25px', padding: '25px' }}>
            <div className="form-row">
              <div className="field-group">
                <label>Plafon Pinjaman</label>
                <h3 className="text-primary-bold" style={{ fontSize: '1.8rem' }}>Rp {plafon.toLocaleString('id-ID')}</h3>
              </div>
              <div className="field-group">
                <label>Tenor</label>
                <h3 style={{ fontSize: '1.8rem' }}>{tenor} <small>Bulan</small></h3>
              </div>
              <div className="field-group" style={{ textAlign: 'right' }}>
                <label>Angsuran / Bln</label>
                <h3 className="text-success-bold" style={{ fontSize: '1.8rem' }}>Rp {angsuranPerBulan.toLocaleString('id-ID')}</h3>
              </div>
            </div>

            <hr style={{ margin: '20px 0', border: 'none', borderTop: '1px solid #eee' }} />

            <div className="rincian-disbursement" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px' }}>
              <div>
                <p style={{ marginBottom: '10px', fontWeight: 'bold', color: 'var(--text-main)' }}>Potongan Awal:</p>
                <div className="rincian-item"><span>Administrasi ({kredit.agen_flag ? '5%' : '6%'})</span> <span>- Rp {admin.toLocaleString('id-ID')}</span></div>
                <div className="rincian-item"><span>Asuransi (2%)</span> <span>- Rp {asuransi.toLocaleString('id-ID')}</span></div>
                <div className="rincian-item"><span>Setoran Tabungan</span> <span>- Rp {tabungan.toLocaleString('id-ID')}</span></div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', textAlign: 'right' }}>
                <label>Total Bersih Diterima:</label>
                <h2 className="text-success-bold">Rp {netTerima.toLocaleString('id-ID')}</h2>
              </div>
            </div>
          </div>

          {/* TABLE AMORTISASI */}
          <div className="form-box" style={{ padding: 0 }}>
            <table className="approval-table">
              <thead style={{ background: '#f1f5f9' }}>
                <tr>
                  <th style={{ textAlign: 'center' }}>BLN</th>
                  <th>JATUH TEMPO</th>
                  <th style={{ textAlign: 'right' }}>POKOK</th>
                  <th style={{ textAlign: 'right' }}>BUNGA</th>
                  <th style={{ textAlign: 'right' }}>TOTAL TAGIHAN</th>
                  <th style={{ textAlign: 'right' }}>SISA POKOK</th>
                  <th className="no-print" style={{ textAlign: 'center' }}>AKSI</th>
                </tr>
              </thead>
              <tbody>
                {jadwalAngsuran.map((row) => (
                  <tr key={row.bulan} className={row.bulan % 2 === 0 ? 'bg-light' : ''}>
                    <td style={{ textAlign: 'center' }}>{row.bulan}</td>
                    <td>{row.tglJatuhTempo}</td>
                    <td style={{ textAlign: 'right' }}>{row.pokok.toLocaleString('id-ID')}</td>
                    <td style={{ textAlign: 'right' }}>{row.bunga.toLocaleString('id-ID')}</td>
                    <td style={{ textAlign: 'right', fontWeight: 'bold', color: 'var(--primary)' }}>{row.total.toLocaleString('id-ID')}</td>
                    <td style={{ textAlign: 'right', color: '#64748b' }}>{row.sisa.toLocaleString('id-ID')}</td>
                    <td className="no-print" style={{ textAlign: 'center' }}>
                      <button className="btn-action-small" onClick={() => triggerPrintBuku(row)}>📖 Cetak Buku</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* HIDDEN PASSBOOK PRINT ELEMENT */}
        <div style={{ display: 'none' }}>
          <div ref={bukuTabunganRef} className="passbook-print-layout" style={{ padding: '10px', fontFamily: 'monospace' }}>
            {selectedRow && (
              <div style={{ display: 'flex', gap: '20px' }}>
                <span>{selectedRow.tglJatuhTempo}</span>
                <span>ANGS_{id}_{selectedRow.bulan}</span>
                <span style={{ minWidth: '100px', textAlign: 'right' }}>{selectedRow.total.toLocaleString('id-ID')}</span>
                <span style={{ minWidth: '100px', textAlign: 'right' }}>{selectedRow.sisa.toLocaleString('id-ID')}</span>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}