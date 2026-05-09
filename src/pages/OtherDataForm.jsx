import { useState } from "react";
import axios from "axios";

export default function OtherDataForm() {
  const [form, setForm] = useState({
    anggota_id: "",
    purpose_desc: "",
    character_desc: "",
    capacity_desc: "",
    capital_desc: "",
    collateral_desc: "",
    condition_desc: "",
    creditcheck_desc: "",
    notes: "",
    created_by: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/otherdata", form);
      alert("Data analisa kredit berhasil disimpan!");
      setForm({
        anggota_id: "",
        purpose_desc: "",
        character_desc: "",
        capacity_desc: "",
        capital_desc: "",
        collateral_desc: "",
        condition_desc: "",
        creditcheck_desc: "",
        notes: "",
        created_by: "",
      });
    } catch (err) {
      alert("Gagal simpan data analisa kredit.");
      console.error(err);
    }
  };

  return (
    <div className="otherdata-page">
      <div className="form-container">
        <h1>Form Analisa Kredit (6C)</h1>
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
            <label>Tujuan Kredit (Purpose)</label>
            <textarea
              name="purpose_desc"
              value={form.purpose_desc}
              onChange={handleChange}
            />
          </div>

          <div className="form-row">
            <label>Karakter (Character)</label>
            <textarea
              name="character_desc"
              value={form.character_desc}
              onChange={handleChange}
            />
          </div>

          <div className="form-row">
            <label>Kemampuan Bayar (Capacity)</label>
            <textarea
              name="capacity_desc"
              value={form.capacity_desc}
              onChange={handleChange}
            />
          </div>

          <div className="form-row">
            <label>Modal/Asset (Capital)</label>
            <textarea
              name="capital_desc"
              value={form.capital_desc}
              onChange={handleChange}
            />
          </div>

          <div className="form-row">
            <label>Jaminan (Collateral)</label>
            <textarea
              name="collateral_desc"
              value={form.collateral_desc}
              onChange={handleChange}
            />
          </div>

          <div className="form-row">
            <label>Kondisi Ekonomi/Lingkungan (Condition)</label>
            <textarea
              name="condition_desc"
              value={form.condition_desc}
              onChange={handleChange}
            />
          </div>

          <div className="form-row">
            <label>Credit Check</label>
            <textarea
              name="creditcheck_desc"
              value={form.creditcheck_desc}
              onChange={handleChange}
            />
          </div>

          <div className="form-row">
            <label>Catatan Tambahan</label>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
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
            <button type="submit" className="btn-primary">Simpan Analisa</button>
          </div>
        </form>
      </div>
    </div>
  );
}
