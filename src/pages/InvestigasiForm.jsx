import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

export default function InvestigasiForm() {
  const { token } = useAuth();
  const [antrian, setAntrian] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // State Form sesuai Tabel investigasi_kredit lo
  const [formData, setFormData] = useState({
    anggota_id: "",
    kredit_id: "",
    bkr: "Milik Sendiri",
    bukti_usaha: "",
    verifikasi_lapangan: "",
    kapasitas_bayar: "",
    keputusan_status: "APPROVED",
    catatan_final: ""
  });
  const [fotoSurvey, setFotoSurvey] = useState(null);

  // 1. Fetch Antrian (Kredit yang belum di-investigasi)
  useEffect(() => {
    const fetchAntrian = async () => {
      try {
        const res = await axios.get("http://localhost:5000/investigasi/antrian", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setAntrian(res.data);
      } catch (err) {
        console.error("Gagal ambil antrian", err);
      }
    };
    if (token) fetchAntrian();
  }, [token]);

  const handleSelectDebitur = (e) => {
    const selectedId = e.target.value;
    const selectedKredit = antrian.find(item => item.kredit_id === parseInt(selectedId));
    
    if (selectedKredit) {
      setFormData({
        ...formData,
        kredit_id: selectedKredit.kredit_id,
        anggota_id: selectedKredit.anggota_id
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.kredit_id) return alert("Pilih debitur dulu!");

    setLoading(true);
    const data = new FormData();
    // Append data text
    Object.keys(formData).forEach(key => data.append(key, formData[key]));
    // Append file
    if (fotoSurvey) data.append("foto_survey", fotoSurvey);

    try {
      await axios.post("http://localhost:5000/investigasi", data, {
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data" 
        }
      });
      alert("✅ Investigasi Berhasil Disimpan!");
      window.location.reload(); // Refresh untuk update antrian
    } catch (err) {
      alert("Gagal simpan investigasi");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      <h1>Analisa & Investigasi Kredit</h1>
      
      <form className="form-box" onSubmit={handleSubmit}>
        <section>
          <h3>📋 Pilih Antrian Debitur</h3>
          <div className="field-group">
            <label>List Proses Analisis (Input Data Anggota 3 Bundel Selesai)</label>
            <select onChange={handleSelectDebitur} required>
              <option value="">-- Pilih Nama Anggota --</option>
              {antrian.map(item => (
                <option key={item.kredit_id} value={item.kredit_id}>
                  {item.anggota_nama} - Rp {item.pinjaman?.toLocaleString()} 
                  {/* Tambahkan indikator status jika perlu */}
                  {item.kredit_status === 'PROSES_SURVEY' && ' (Antrian Baru/Revisi)'}
                </option>
              ))}
            </select>
          </div>
        </section>

        {formData.kredit_id && (
          <>
            <section>
              <h3>🔍 Hasil Verifikasi Lapangan</h3>
              <div className="form-row">
                <div className="field-group">
                  <label>Status Kepemilikan Rumah (BKR)</label>
                  <select value={formData.bkr} onChange={e => setFormData({...formData, bkr: e.target.value})}>
                    <option value="Milik Sendiri">Milik Sendiri</option>
                    <option value="Sewa/Kontrak">Sewa/Kontrak</option>
                    <option value="Rumah Dinas">Rumah Dinas</option>
                    <option value="Ikut Orang Tua">Ikut Orang Tua</option>
                  </select>
                </div>
                <div className="field-group">
                  <label>Bukti Usaha</label>
                  <input type="text" placeholder="Misal: SKU / Foto Kios" value={formData.bukti_usaha} onChange={e => setFormData({...formData, bukti_usaha: e.target.value})} />
                </div>
              </div>

              <div className="field-group">
                <label>Detail Verifikasi Lapangan</label>
                <textarea rows="3" placeholder="Ceritakan kondisi usaha/rumah debitur..." value={formData.verifikasi_lapangan} onChange={e => setFormData({...formData, verifikasi_lapangan: e.target.value})}></textarea>
              </div>

              <div className="form-row">
                <div className="field-group">
                  <label>Rekomendasi Kapasitas Bayar (IDR/Bulan)</label>
                  <input type="number" placeholder="Rp" value={formData.kapasitas_bayar} onChange={e => setFormData({...formData, kapasitas_bayar: e.target.value})} />
                </div>
                <div className="field-group">
                  <label>Foto Survey Lapangan</label>
                  <input type="file" onChange={e => setFotoSurvey(e.target.files[0])} />
                </div>
              </div>
            </section>

            <section>
              <h3>⚖️ Keputusan Analis</h3>
              <div className="form-row">
                <div className="field-group">
                  <label>Status Keputusan</label>
                  <select className={formData.keputusan_status} value={formData.keputusan_status} onChange={e => setFormData({...formData, keputusan_status: e.target.value})}>
                    <option value="APPROVED" style={{color: 'green'}}>DISETUJUI (APPROVED)</option>
                    <option value="REJECTED" style={{color: 'red'}}>DITOLAK (REJECTED)</option>
                  </select>
                </div>
              </div>
              <div className="field-group">
                <label>Catatan Final / Alasan</label>
                <textarea rows="2" value={formData.catatan_final} onChange={e => setFormData({...formData, catatan_final: e.target.value})}></textarea>
              </div>
            </section>

            <button type="submit" className="btn-primary full-btn" disabled={loading}>
              {loading ? "Menyimpan..." : "💾 SIMPAN HASIL INVESTIGASI"}
            </button>
          </>
        )}
      </form>
    </div>
  );
}