import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Helper hitung usia
const hitungUsia = (tanggalLahir) => {
  if (!tanggalLahir) return "-";
  const lahir = new Date(tanggalLahir);
  const sekarang = new Date();
  let usia = sekarang.getFullYear() - lahir.getFullYear();
  const bulan = sekarang.getMonth() - lahir.getMonth();
  if (bulan < 0 || (bulan === 0 && sekarang.getDate() < lahir.getDate())) {
    usia--;
  }
  return usia;
};

export default function BerkasForm() {
  const { id } = useParams(); // Mengambil ID dari URL
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const createdBy = user?.user_id || null;

  const [anggotaData, setAnggotaData] = useState(null);
  const [loadingAnggota, setLoadingAnggota] = useState(false);

  const [otherdata, setOtherdata] = useState({
    purpose_desc: "",
    character_desc: "",
    capacity_desc: "",
    capital_desc: "",
    collateral_desc: "",
    condition_desc: "",
    creditcheck_desc: "",
    notes: "",
    info_negatif: "No",
  });

  const [dokumenList, setDokumenList] = useState([
    { dokumen_tipe: "", file: null, nama_file: "" },
  ]);

  // Load Data Anggota
  useEffect(() => {
    if (!id || !token) return;
    setLoadingAnggota(true);
    axios
      .get(`http://localhost:5000/berkas/anggotabundel2/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        // Mengambil nested object 'anggota' sesuai struktur payload API lo
        setAnggotaData(res.data.anggota || res.data);
      })
      .catch((err) => {
        console.error("Error fetch anggota:", err);
        alert("Gagal mengambil data anggota");
      })
      .finally(() => setLoadingAnggota(false));
  }, [id, token]);

  const handleOtherChange = (field, value) => {
    setOtherdata((prev) => ({ ...prev, [field]: value }));
  };

  const handleDokumenChange = (index, field, value) => {
    const newList = [...dokumenList];
    newList[index][field] = value;
    setDokumenList(newList);
  };

  const addDokumen = () => {
    setDokumenList([...dokumenList, { dokumen_tipe: "", file: null, nama_file: "" }]);
  };

  const saveBundle2 = async () => {
    if (!anggotaData?.anggota_id) {
      return alert("ID Anggota tidak ditemukan. Pastikan data sudah termuat.");
    }

    try {
      const formData = new FormData();
      formData.append("otherdata", JSON.stringify({ ...otherdata, created_by: createdBy }));
      formData.append("anggota_id", anggotaData.anggota_id);

      dokumenList.forEach((d) => {
        if (d.file) {
          formData.append("files", d.file);
          formData.append("dokumen_tipe", d.dokumen_tipe);
        }
      });

      await axios.post("http://localhost:5000/berkas", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      alert("Bundle 2 (Berkas & Analisa) Berhasil Disimpan!");
      // Setelah simpan, lanjut ke Bundel 3 (Kredit)
      navigate(`/account/aplikasi-baru/kredit/${id}`);
    } catch (err) {
      console.error(err);
      alert("Gagal simpan bundle 2");
    }
  };

  return (
    <div className="form-container">
      <h1>Unggah Kelengkapan Survey</h1>

      {/* HEADER INFO ANGGOTA */}
      <div className="form-box" style={{ marginBottom: "20px", borderLeft: "5px solid #007bff", backgroundColor: "#f0f7ff" }}>
        <div className="form-row">
          <div className="field-group">
            <label>Data Anggota</label>
            {loadingAnggota ? <p>Memuat data...</p> : (
              <p style={{ fontWeight: "bold", fontSize: "1.1rem", margin: 0 }}>
                {anggotaData?.anggota_nama || "N/A"} ({anggotaData?.anggota_ktp || "-"})
              </p>
            )}
          </div>
          <div className="field-group">
            <label>Usia | Tempat Lahir</label>
            <p style={{ fontWeight: "bold", margin: 0 }}>
              {anggotaData ? hitungUsia(anggotaData.tanggallahir) : "-"} Tahun | {anggotaData?.tempatlahir || "-"}
            </p>
          </div>
        </div>
      </div>

      <div className="form-box">
        {/* ANALISA 5C SECTIONS */}
        <section>
          <h3>Analisa Karakter & Tujuan</h3>
          <div className="form-row">
            <div className="field-group">
              <label>Tujuan Pinjaman</label>
              <select value={otherdata.purpose_desc} onChange={(e) => handleOtherChange("purpose_desc", e.target.value)}>
                <option value="">-- Pilih --</option>
                <option value="Keperluan Pribadi">Keperluan Pribadi</option>
                <option value="Pendidikan">Pendidikan</option>
                <option value="Kesehatan">Kesehatan</option>
                <option value="Modal Usaha">Modal Usaha</option>
              </select>
            </div>
            <div className="field-group">
              <label>Reputasi Nasabah (Character)</label>
              <div className="radio-group">
                <label><input type="radio" name="char" value="Positif" checked={otherdata.character_desc === "Positif"} onChange={(e) => handleOtherChange("character_desc", e.target.value)} /> Positif</label>
                <label><input type="radio" name="char" value="Negatif" checked={otherdata.character_desc === "Negatif"} onChange={(e) => handleOtherChange("character_desc", e.target.value)} /> Negatif</label>
              </div>
            </div>
          </div>

          <div className="form-row">
            <div className="field-group">
              <label>Info Negatif</label>
              <div className="radio-group">
                <label><input type="radio" name="negatif" value="Yes" checked={otherdata.info_negatif === "Yes"} onChange={(e) => handleOtherChange("info_negatif", e.target.value)} /> Ada</label>
                <label><input type="radio" name="negatif" value="No" checked={otherdata.info_negatif === "No"} onChange={(e) => handleOtherChange("info_negatif", e.target.value)} /> Tidak Ada</label>
              </div>
            </div>
            <div className="field-group">
              <label>Hasil Credit Check</label>
              <input type="text" value={otherdata.creditcheck_desc} onChange={(e) => handleOtherChange("creditcheck_desc", e.target.value)} placeholder="Misal: SLIK Bersih" />
            </div>
          </div>
        </section>

        <section>
          <h3>Analisa Kapasitas & Modal</h3>
          <div className="form-row">
            <div className="field-group">
              <label>Lama Bekerja / Usaha</label>
              <select value={otherdata.collateral_desc} onChange={(e) => handleOtherChange("collateral_desc", e.target.value)}>
                <option value="">-- Pilih --</option>
                <option value="<3 Tahun">&lt; 3 Tahun</option>
                <option value=">5 Tahun">&gt; 5 Tahun</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
            <div className="field-group">
              <label>Kondisi Pekerjaan Keluarga</label>
              <select value={otherdata.condition_desc} onChange={(e) => handleOtherChange("condition_desc", e.target.value)}>
                <option value="">-- Pilih --</option>
                <option value="Suami bekerja">Suami bekerja</option>
                <option value="Istri bekerja">Istri bekerja</option>
                <option value="Suami & Istri bekerja">Suami & Istri bekerja</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="field-group">
              <label>Kesesuaian Aset (Capital)</label>
              <div className="radio-group">
                <label><input type="radio" name="capital" value="Sesuai" checked={otherdata.capital_desc === "Sesuai"} onChange={(e) => handleOtherChange("capital_desc", e.target.value)} /> Sesuai</label>
                <label><input type="radio" name="capital" value="Tidak Sesuai" checked={otherdata.capital_desc === "Tidak Sesuai"} onChange={(e) => handleOtherChange("capital_desc", e.target.value)} /> Tidak Sesuai</label>
              </div>
            </div>
            <div className="field-group">
              <label>Profesi / Bidang Usaha</label>
              <input type="text" value={otherdata.capacity_desc} onChange={(e) => handleOtherChange("capacity_desc", e.target.value)} placeholder="Contoh: Perdagangan" />
            </div>
          </div>
        </section>

        <section>
          <h3>Catatan Tambahan</h3>
          <div className="form-row full-width">
            <div className="field-group">
              <label>Hasil Wawancara & Survey Lapangan</label>
              <textarea value={otherdata.notes} onChange={(e) => handleOtherChange("notes", e.target.value)} rows="4" placeholder="Tuliskan detail temuan di lapangan..." />
            </div>
          </div>
        </section>

        {/* UPLOAD SECTION */}
        <section>
          <h3>📎 Dokumen Pendukung</h3>
          {dokumenList.map((d, idx) => (
            <div key={idx} className="form-row" style={{ background: "#f8f9fa", padding: "15px", borderRadius: "8px", marginBottom: "10px", border: "1px solid #ddd" }}>
              <div className="field-group">
                <label>Jenis Dokumen</label>
                <input type="text" placeholder="KTP / KK / Slip Gaji" value={d.dokumen_tipe} onChange={(e) => handleDokumenChange(idx, "dokumen_tipe", e.target.value)} required />
              </div>
              <div className="field-group">
                <label>File</label>
                <input type="file" onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    handleDokumenChange(idx, "file", file);
                    handleDokumenChange(idx, "nama_file", file.name);
                  }
                }} required />
              </div>
            </div>
          ))}
          <button type="button" className="btn-secondary" onClick={addDokumen} style={{ marginTop: "10px" }}>
            + Tambah Baris Dokumen
          </button>
        </section>

        <div className="form-actions">
          <button className="btn-primary" onClick={saveBundle2} style={{ width: '100%', padding: '18px', fontSize: '1.1rem', marginTop: '20px' }}>
            SIMPAN DAN LANJUT KE KREDIT
          </button>
        </div>
      </div>
    </div>
  );
}