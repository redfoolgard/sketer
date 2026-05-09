import { useState } from "react";
import axios from "axios";

export default function BankBpjsForm() {
  const [form, setForm] = useState({
    anggota_id: "",
    bank_nama: "",
    nokartuatm: "",
    bank_pin: "",
    bank_pemilik: "",
    banking_saldo: 0,
    no_bpjs: "",
    bpjs_pemilik: "",
    bpjs_saldo: 0,
    created_by: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/bankbpjs", form);
      alert("Data Bank/BPJS berhasil disimpan!");
      setForm({
        anggota_id: "",
        bank_nama: "",
        nokartuatm: "",
        bank_pin: "",
        bank_pemilik: "",
        banking_saldo: 0,
        no_bpjs: "",
        bpjs_pemilik: "",
        bpjs_saldo: 0,
        created_by: "",
      });
    } catch (err) {
      alert("Gagal simpan data Bank/BPJS.");
      console.error(err);
    }
  };

  return (
    <div className="bankbpjs-page">
      <div className="form-container">
        <h1>Form Bank & BPJS</h1>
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
            <label>Nama Bank</label>
            <input
              type="text"
              name="bank_nama"
              value={form.bank_nama}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-row">
            <label>No Kartu ATM</label>
            <input
              type="text"
              name="nokartuatm"
              value={form.nokartuatm}
              onChange={handleChange}
            />
          </div>

          <div className="form-row">
            <label>PIN Bank</label>
            <input
              type="password"
              name="bank_pin"
              value={form.bank_pin}
              onChange={handleChange}
            />
          </div>

          <div className="form-row">
            <label>Pemilik Rekening</label>
            <input
              type="text"
              name="bank_pemilik"
              value={form.bank_pemilik}
              onChange={handleChange}
            />
          </div>

          <div className="form-row">
            <label>Saldo Bank</label>
            <input
              type="number"
              step="0.01"
              name="banking_saldo"
              value={form.banking_saldo}
              onChange={handleChange}
            />
          </div>

          <div className="form-row">
            <label>No BPJS</label>
            <input
              type="text"
              name="no_bpjs"
              value={form.no_bpjs}
              onChange={handleChange}
            />
          </div>

          <div className="form-row">
            <label>Pemilik BPJS</label>
            <input
              type="text"
              name="bpjs_pemilik"
              value={form.bpjs_pemilik}
              onChange={handleChange}
            />
          </div>

          <div className="form-row">
            <label>Saldo BPJS</label>
            <input
              type="number"
              step="0.01"
              name="bpjs_saldo"
              value={form.bpjs_saldo}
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
            <button type="submit" className="btn-primary">Simpan Data</button>
          </div>
        </form>
      </div>
    </div>
  );
}
