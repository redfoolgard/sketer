import { useState, useEffect } from "react";
import axios from "axios";

export default function SurveyPage() {
  const [prospekList, setProspekList] = useState([]);
  const [form, setForm] = useState({
    prospek_id: "",
    surveyor_id: "", // bisa diisi manual atau dari login user
    agent_id: "",
    catatan: "",
    hasil: "SIAP INPUT",
  });

  useEffect(() => {
    fetchProspekBelum();
  }, []);

  const fetchProspekBelum = async () => {
    try {
      const res = await axios.get("http://localhost:5000/survey/prospek-belum");
      setProspekList(res.data);
    } catch (err) {
      console.error("Gagal ambil prospek belum disurvey", err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/survey", form);
      alert("Survey berhasil disimpan!");
      setForm({
        prospek_id: "",
        surveyor_id: "",
        agent_id: "",
        catatan: "",
        hasil: "SIAP INPUT",
      });
      fetchProspekBelum(); // refresh dropdown
    } catch (err) {
      alert("Gagal simpan survey.");
      console.error(err);
    }
  };

  return (
    <div className="survey-page">
      <div className="form-container">
      <h1>Input Survey</h1>
      <form className="form-box" onSubmit={handleSubmit}>
        <div className="form-row">
          <label>Prospek</label>
          <select
            name="prospek_id"
            value={form.prospek_id}
            onChange={handleChange}
            required
          >
            <option value="">-- Pilih Prospek --</option>
            {prospekList.map((p) => (
              <option key={p.prospek_id} value={p.prospek_id}>
                {p.nama}
              </option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <label>Surveyor ID</label>
          <input
            type="text"
            name="surveyor_id"
            value={form.surveyor_id}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-row">
          <label>Agent ID</label>
          <input
            type="text"
            name="agent_id"
            value={form.agent_id}
            onChange={handleChange}
          />
        </div>

        <div className="form-row">
          <label>Catatan</label>
          <textarea
            name="catatan"
            value={form.catatan}
            onChange={handleChange}
          />
        </div>

        <div className="form-row">
          <label>Hasil</label>
          <select name="hasil" value={form.hasil} onChange={handleChange}>
            <option value="SIAP INPUT">SIAP INPUT</option>
            <option value="KEBERATAN">KEBERATAN</option>
            <option value="BELUM SETUJU">BELUM SETUJU</option>
            <option value="LAIN-LAIN">LAIN-LAIN</option>
          </select>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary">Simpan Survey</button>
        </div>
      </form>
      </div>
    </div>
  );
}
