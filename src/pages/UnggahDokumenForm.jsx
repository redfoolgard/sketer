import { useState } from "react";
import axios from "axios";

export default function UnggahDokumenForm() {
  const [form, setForm] = useState({
    anggota_id: "",
    dokumen_tipe: "",
    nama_file: "",
    file_path: "",
    created_by: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/unggah-dokumen", form);
      alert("Dokumen berhasil diunggah!");
      setForm({
        anggota_id: "",
        dokumen_tipe: "",
        nama_file: "",
        file_path: "",
        created_by: "",
      });
    } catch (err) {
      alert("Gagal unggah dokumen.");
      console.error(err);
    }
  };

  return (
    <div className="unggahdokumen-page">
      <div className="form-container">
        <h1>Form Unggah Dokumen</h1>
        <form className="form-box" onSubmit={handleSubmit}>
          <div className="form-row">
            <label>Anggota ID</label>
            <input
              type="text"
              name="anggota_id"
              value={form.anggota_id}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-row">
            <label>Tipe Dokumen</label>
            <select
              name="dokumen_tipe"
              value={form.dokumen_tipe}
              onChange={handleChange}
              required
            >
              <option value="">-- Pilih --</option>
              <option value="KTP">KTP</option>
              <option value="KK">KK</option>
              <option value="SURVEY">Survey</option>
              <option value="FOTO_RUMAH">Foto Rumah</option>
              <option value="LAINNYA">Lainnya</option>
            </select>
          </div>

          <div className="form-row">
            <label>Nama File</label>
            <input
              type="text"
              name="nama_file"
              value={form.nama_file}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-row">
            <label>File Path / URL</label>
            <input
              type="text"
              name="file_path"
              value={form.file_path}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-row">
            <label>Created By</label>
            <input
              type="text"
              name="created_by"
              value={form.created_by}
              onChange={handleChange}
            />
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary">Simpan Dokumen</button>
          </div>
        </form>
      </div>
    </div>
  );
}
