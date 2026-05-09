import { useState } from "react";
import axios from "axios";

export default function PotonganForm() {
  const [form, setForm] = useState({
    kredit_id: "",
    tabungan_jumlah: 0,
    asuransi_jumlah: 0,
    admin_jumlah: 0,
    komisi_agen_jumlah: 0,
    total_potongan: 0,
    potongan_bersih: 0,
    created_by: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const updated = { ...prev, [name]: value };
      // hitung otomatis total potongan dan bersih
      const total =
        parseFloat(updated.tabungan_jumlah || 0) +
        parseFloat(updated.asuransi_jumlah || 0) +
        parseFloat(updated.admin_jumlah || 0) +
        parseFloat(updated.komisi_agen_jumlah || 0);
      updated.total_potongan = total;
      updated.potongan_bersih = parseFloat(updated.kredit_id ? updated.kredit_id : 0) - total; 
      // catatan: potongan_bersih biasanya dihitung dari pinjaman, disini dummy
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/potongan", form);
      alert("Data potongan berhasil disimpan!");
      setForm({
        kredit_id: "",
        tabungan_jumlah: 0,
        asuransi_jumlah: 0,
        admin_jumlah: 0,
        komisi_agen_jumlah: 0,
        total_potongan: 0,
        potongan_bersih: 0,
        created_by: "",
      });
    } catch (err) {
      alert("Gagal simpan data potongan.");
      console.error(err);
    }
  };

  return (
    <div className="potongan-page">
      <div className="form-container">
        <h1>Form Potongan Kredit</h1>
        <form className="form-box" onSubmit={handleSubmit}>
          <div className="form-row">
            <label>Kredit ID</label>
            <input
              type="text"
              name="kredit_id"
              value={form.kredit_id}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-row">
            <label>Tabungan</label>
            <input
              type="number"
              step="0.01"
              name="tabungan_jumlah"
              value={form.tabungan_jumlah}
              onChange={handleChange}
            />
          </div>

          <div className="form-row">
            <label>Asuransi</label>
            <input
              type="number"
              step="0.01"
              name="asuransi_jumlah"
              value={form.asuransi_jumlah}
              onChange={handleChange}
            />
          </div>

          <div className="form-row">
            <label>Admin</label>
            <input
              type="number"
              step="0.01"
              name="admin_jumlah"
              value={form.admin_jumlah}
              onChange={handleChange}
            />
          </div>

          <div className="form-row">
            <label>Komisi Agen</label>
            <input
              type="number"
              step="0.01"
              name="komisi_agen_jumlah"
              value={form.komisi_agen_jumlah}
              onChange={handleChange}
            />
          </div>

          <div className="form-row">
            <label>Total Potongan</label>
            <input
              type="number"
              step="0.01"
              name="total_potongan"
              value={form.total_potongan}
              readOnly
            />
          </div>

          <div className="form-row">
            <label>Potongan Bersih</label>
            <input
              type="number"
              step="0.01"
              name="potongan_bersih"
              value={form.potongan_bersih}
              readOnly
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
            <button type="submit" className="btn-primary">Simpan Potongan</button>
          </div>
        </form>
      </div>
    </div>
  );
}
