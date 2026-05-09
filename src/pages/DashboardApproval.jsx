import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

export default function DashboardApproval() {
  const { token } = useAuth();
  const [antrian, setAntrian] = useState([]);
  const [selectedData, setSelectedData] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [catatanKacab, setCatatanKacab] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchPending = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/investigasi/monitoring-approval", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAntrian(res.data);
    } catch (err) {
      console.error("Gagal ambil data approval", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (token) fetchPending(); }, [token]);

  const handleDecision = async (keputusan) => {
    if (!catatanKacab && keputusan !== 'APPROVE') {
      return alert("Mohon isi catatan alasan jika menolak atau minta survey ulang!");
    }
    if (!window.confirm(`Yakin ingin memproses keputusan: ${keputusan}?`)) return;

    try {
      await axios.post("http://localhost:5000/investigasi/decide", {
        kredit_id: selectedData.kredit_id,
        keputusan: keputusan,
        catatan: catatanKacab
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      alert(`Berhasil Memproses: ${keputusan}`);
      closeModal();
      fetchPending(); 
    } catch (err) {
      alert("Gagal memproses keputusan.");
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedData(null);
    setCatatanKacab("");
  };

  return (
    <div className="main-content">
      <div className="form-container">
        <header style={{ marginBottom: '30px' }}>
          <h1>🏛️ Dashboard Approval</h1>
          <p style={{ color: 'var(--text-muted)' }}>Panel Keputusan Kepala Cabang</p>
        </header>

        <div className="form-box" style={{ padding: '0' }}>
          <table className="approval-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ background: '#f8f9fa' }}>
              <tr>
                <th>Debitur</th>
                <th>Plafon</th>
                <th>Rekomendasi Analis</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {antrian.length > 0 ? antrian.map((item) => (
                <tr key={item.investigasi_id} style={{ borderBottom: '1px solid #eee' }}>
                  <td><strong>{item.anggota_nama}</strong></td>
                  <td>Rp {Number(item.pinjaman).toLocaleString('id-ID')}</td>
                  <td>
                    <span className={`badge-status badge-${item.keputusan_status?.toLowerCase()}`}>
                      {item.keputusan_status}
                    </span>
                  </td>
                  <td>
                    <button className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }} 
                      onClick={() => { setSelectedData(item); setShowModal(true); }}>
                      Review Detail
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                    {loading ? "Memuat data..." : "Tidak ada antrian approval saat ini."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {showModal && selectedData && (
          <div className="modal-overlay">
            <div className="form-box" style={{ maxWidth: '800px', width: '90%', position: 'relative', overflowY: 'auto', maxHeight: '90vh' }}>
              <h3 style={{ borderBottom: '2px solid var(--primary)', paddingBottom: '10px' }}>
                🔍 Detail Investigasi: {selectedData.anggota_nama}
              </h3>
              
              <div className="form-row" style={{ marginTop: '20px' }}>
                <div className="info-section">
                  <p><strong>Plafon:</strong> Rp {Number(selectedData.pinjaman).toLocaleString('id-ID')}</p>
                  <p><strong>Tenor:</strong> {selectedData.tenor} Bulan</p>
                  <p><strong>Kapasitas Bayar:</strong> Rp {Number(selectedData.kapasitas_bayar).toLocaleString('id-ID')}/bln</p>
                  <p><strong>Hasil Lapangan:</strong> {selectedData.verifikasi_lapangan}</p>
                  <div className="checkbox-group" style={{ marginTop: '15px', background: '#eef2f7' }}>
                    <p><strong>Catatan Analis:</strong> <br/> <em>"{selectedData.catatan_final}"</em></p>
                  </div>
                </div>
                
                <div className="photo-section" style={{ textAlign: 'center' }}>
                  <label>FOTO SURVEY LAPANGAN</label>
                  <div className="photo-frame">
                    {selectedData.file_path ? (
                      <img 
                        src={`http://localhost:5000/${selectedData.file_path}`} 
                        alt="Survey" 
                        className="img-survey-preview"
                      />
                    ) : <p style={{ padding: '20px' }}>Gambar tidak tersedia</p>}
                  </div>
                </div>
              </div>

              <section style={{ background: '#fff9f9', padding: '20px', borderRadius: '8px', border: '1px solid #ffeaea' }}>
                <label style={{ color: 'var(--text-main)', marginBottom: '10px', display: 'block' }}>✍️ CATATAN KEPALA CABANG</label>
                <textarea 
                  value={catatanKacab} 
                  onChange={(e) => setCatatanKacab(e.target.value)}
                  placeholder="Wajib diisi jika menolak atau survey ulang..."
                  style={{ marginBottom: '20px' }}
                />
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '10px' }}>
                  <button className="btn-primary" style={{ background: 'var(--success)' }} onClick={() => handleDecision('APPROVE')}>✅ APPROVE</button>
                  <button className="btn-primary" style={{ background: '#f39c12' }} onClick={() => handleDecision('RETRY_SURVEY')}>🔄 RE-SURVEY</button>
                  <button className="btn-primary" style={{ background: 'var(--danger)' }} onClick={() => handleDecision('REJECT_FINAL')}>❌ REJECT</button>
                  <button className="btn-primary" style={{ background: 'var(--secondary)' }} onClick={closeModal}>TUTUP</button>
                </div>
              </section>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}