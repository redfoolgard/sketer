import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

export default function Disbursement() {
  const { token } = useAuth();
  const [antrian, setAntrian] = useState([]);
  const [selectedData, setSelectedData] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // State khusus untuk Bukti Transfer
  const [previewImage, setPreviewImage] = useState(null);
  const [imageFile, setImageFile] = useState(null);

  const [formData, setFormData] = useState({
    metode_pencairan: "TRANSFER",
    nama_penerima: "",
    hubungan_penerima: "ANGGOTA",
    catatan_cair: "",
    status_atm_ditahan: true
  });

  const fetchReadyToDisburse = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/disbursement/list", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAntrian(res.data);
    } catch (err) {
      console.error("Gagal ambil data pencairan", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (token) fetchReadyToDisburse(); }, [token]);

  // Fungsi Handle Paste Screenshot
  const handlePaste = (e) => {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf("image") !== -1) {
        const blob = items[i].getAsFile();
        const reader = new FileReader();
        reader.onload = (event) => {
          setPreviewImage(event.target.result);
          setImageFile(blob);
        };
        reader.readAsDataURL(blob);
      }
    }
  };

  // Fungsi Handle Upload Manual
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const handleOpenModal = (item) => {
    setSelectedData(item);
    setPreviewImage(null);
    setImageFile(null);
    setFormData({
      ...formData,
      nama_penerima: item.anggota_nama,
      hubungan_penerima: "ANGGOTA",
      catatan_cair: ""
    });
    setShowModal(true);
  };

  const handleCairkan = async () => {
    if (!window.confirm("Konfirmasi: Apakah dana sudah benar-benar diserahkan/transfer?")) return;

    // Gunakan FormData karena ada upload file
    const dataToSend = new FormData();
    dataToSend.append("kredit_id", selectedData.kredit_id);
    dataToSend.append("jumlah_cair", selectedData.potongan_bersih);
    dataToSend.append("metode_pencairan", formData.metode_pencairan);
    dataToSend.append("nama_penerima", formData.nama_penerima);
    dataToSend.append("hubungan_penerima", formData.hubungan_penerima);
    dataToSend.append("catatan_cair", formData.catatan_cair);
    dataToSend.append("status_atm_ditahan", formData.status_atm_ditahan);
    if (imageFile) dataToSend.append("bukti_transfer", imageFile);

    try {
      await axios.post("http://localhost:5000/disbursement/execute", dataToSend, {
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data" 
        }
      });

      alert("🎉 Pencairan Berhasil Dicatat!");
      setShowModal(false);
      fetchReadyToDisburse();
    } catch (err) {
      alert("Gagal memproses pencairan.");
    }
  };

  return (
    <div className="main-content">
      <div className="form-container">
        <header style={{ marginBottom: '30px' }}>
          <h1>💸 Modul Pencairan (Disbursement)</h1>
          <p style={{ color: 'var(--text-muted)' }}>Daftar pinjaman siap cair</p>
        </header>

        <div className="form-box" style={{ padding: '0', overflow: 'hidden' }}>
          <table className="approval-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th>Nama Debitur</th>
                <th>Terima Bersih</th>
                <th>Rekening Tujuan</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {antrian.map((item) => (
                <tr key={item.kredit_id} style={{ borderBottom: '1px solid #eee' }}>
                  <td><strong>{item.anggota_nama}</strong></td>
                  <td style={{ color: 'var(--success)', fontWeight: 'bold' }}>
                    Rp {Number(item.potongan_bersih).toLocaleString('id-ID')}
                  </td>
                  <td>{item.bank_nama} - {item.nokartuatm}</td>
                  <td>
                    <button className="btn-primary" onClick={() => handleOpenModal(item)}>Proses Cair</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showModal && selectedData && (
          <div className="modal-overlay">
            <div className="form-box" style={{ maxWidth: '700px', width: '95%', gap: '15px', maxHeight: '90vh', overflowY: 'auto' }}>
              <h3>💵 Konfirmasi Pencairan</h3>
              
              <div className="info-header-box">
                <p className="label-status">Nominal Cair</p>
                <h2 style={{ color: 'var(--primary)' }}>Rp {Number(selectedData.potongan_bersih).toLocaleString('id-ID')}</h2>
              </div>

              <div className="form-row">
                <div className="field-group">
                  <label>Metode</label>
                  <select value={formData.metode_pencairan} onChange={(e) => setFormData({...formData, metode_pencairan: e.target.value})}>
                    <option value="TRANSFER">TRANSFER BANK</option>
                    <option value="CASH">TUNAI / CASH</option>
                  </select>
                </div>
                <div className="field-group">
                  <label>Nama Penerima</label>
                  <input type="text" value={formData.nama_penerima} onChange={(e) => setFormData({...formData, nama_penerima: e.target.value})} />
                </div>
              </div>

              {/* AREA UPLOAD / PASTE SCREENSHOT */}
              <div className="field-group">
                <label>Bukti Transfer (Klik lalu Ctrl+V untuk Paste Screenshot)</label>
                <div 
                  className="photo-frame" 
                  onPaste={handlePaste}
                  tabIndex="0"
                  style={{ cursor: 'pointer', background: '#fcfcfc', transition: '0.3s' }}
                  onClick={() => document.getElementById('fileInput').click()}
                >
                  {previewImage ? (
                    <img src={previewImage} alt="Preview" className="img-survey-preview" style={{ maxHeight: '200px', objectFit: 'contain' }} />
                  ) : (
                    <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                      <p>📸 Klik untuk upload file</p>
                      <small>atau pencet <b>Ctrl + V</b> untuk paste screenshot</small>
                    </div>
                  )}
                </div>
                <input type="file" id="fileInput" hidden onChange={handleFileChange} accept="image/*" />
              </div>

              <div className="checkbox-group">
                <input type="checkbox" checked={formData.status_atm_ditahan} onChange={(e) => setFormData({...formData, status_atm_ditahan: e.target.checked})} />
                <label>Kartu ATM Jaminan sudah ditahan KSP</label>
              </div>

              <div className="button-group" style={{ display: 'flex', gap: '10px' }}>
                <button className="btn-primary" style={{ flex: 2 }} onClick={handleCairkan}>KONFIRMASI SELESAI</button>
                <button className="btn-primary" style={{ background: 'var(--secondary)', flex: 1 }} onClick={() => setShowModal(false)}>BATAL</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}