import { useState, useEffect } from "react";
import axios from "axios";

export default function TambahProspekBaru() {
  const [form, setForm] = useState({
    nama: "",
    alamat: "",
    no_hp: "",
    pekerjaan: "",
    tanggal_survey: "",
    cabang: "Citawa",
    agen_flag: "N",
  });

  const [prospekList, setProspekList] = useState([]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const fetchProspek = async () => {
    try {
      const res = await axios.get("http://localhost:5000/prospek");
      setProspekList(res.data);
    } catch (err) {
      console.error("Gagal ambil data prospek", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/prospek", form);
      alert("Prospek berhasil ditambahkan!");
      setForm({
        nama: "",
        alamat: "",
        no_hp: "",
        pekerjaan: "",
        tanggal_survey: "",
        cabang: "Citawa",
        agen_flag: "N",
      });
      fetchProspek(); // refresh tabel
    } catch (err) {
      alert("Gagal menambahkan prospek.");
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Yakin ingin hapus prospek ini?")) return;
    try {
      await axios.delete(`http://localhost:5000/prospek/${id}`);
      fetchProspek(); // refresh tabel
    } catch (err) {
      alert("Gagal menghapus prospek.");
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProspek();
  }, []);

  return (
    <div className="prospek-form-page">
      <div className="form-container">
        <h1>Tambah Prospek Baru</h1>
        <form className="form-box" onSubmit={handleSubmit}>
          {[
            { label: "Nama", name: "nama", type: "text", required: true },
            { label: "Alamat", name: "alamat", type: "text" },
            { label: "No HP", name: "no_hp", type: "text" },
            { label: "Pekerjaan", name: "pekerjaan", type: "text" },
            { label: "Tanggal Survey", name: "tanggal_survey", type: "date" },
          ].map((field) => (
            <div className="form-row" key={field.name}>
              <label>{field.label}</label>
              <input
                type={field.type}
                name={field.name}
                value={form[field.name]}
                onChange={handleChange}
                required={field.required || false}
              />
            </div>
          ))}

          <div className="form-row">
            <label>Cabang</label>
            <select name="cabang" value={form.cabang} onChange={handleChange}>
              <option value="Citawa">Citawa</option>
              <option value="Cikupa">Cikupa</option>
              <option value="Pasar Kemis">Pasar Kemis</option>
            </select>
          </div>

          <div className="form-row">
            <label>Agen?</label>
            <select name="agen_flag" value={form.agen_flag} onChange={handleChange}>
              <option value="Y">Ya</option>
              <option value="N">Tidak</option>
            </select>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary">Simpan Prospek</button>
          </div>
        </form>
      </div>

      <div className="prospek-table">
        <h2>Data Prospek Tersimpan</h2>
        <table>
          <thead>
            <tr>
              <th>No</th>
              <th>Nama</th>
              <th>Alamat</th>
              <th>No HP</th>
              <th>Pekerjaan</th>
              <th>Tanggal Survey</th>
              <th>Cabang</th>
              <th>Agen</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {prospekList.map((item, index) => (
              <tr key={item.prospek_id}>
                <td>{index + 1}</td>
                <td>{item.nama}</td>
                <td>{item.alamat}</td>
                <td>{item.no_hp}</td>
                <td>{item.pekerjaan}</td>
                <td>{item.tanggal_survey}</td>
                <td>{item.cabang}</td>
                <td>{item.agen_flag}</td>
                <td>{item.status}</td>
                <td>
                  <button className="btn-danger" onClick={() => handleDelete(item.prospek_id)}>
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
