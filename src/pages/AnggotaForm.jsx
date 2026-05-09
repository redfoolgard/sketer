import { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function AnggotaForm({ onSuccess }) {
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    anggota: {
      anggota_ktp: "", anggota_nama: "", jeniskelamin: "",
      tempatlahir: "", tanggallahir: "", statuspernikahan: "",
      notelp: "", email: "", is_active: true
    },
    pasangan: {
      pasangan_ktp: "", pasangan_nama: "", pasangan_pekerjaan: "", notelp: ""
    },
    alamat: {
      ktp: {
        alamat_lengkap: "", provinsi: "", kota: "", kecamatan: "",
        desa: "", rt: "", rw: "", kodepos: "", ownership_status: "MILIK SENDIRI"
      },
      domisili: {
        alamat_lengkap: "", provinsi: "", kota: "", kecamatan: "",
        desa: "", rt: "", rw: "", kodepos: "", ownership_status: "KONTRAK"
      },
    },
    sameAddress: false,
    kontak_darurat: { kontak_nama: "", relationship: "", notelp: "" },
    pekerjaan: {
      jabatan: "", perusahaan_nama: "", perusahaan_alamat: "",
      gaji_bulanan: "", mulai_bekerja: ""
    },
  });

  // State Dropdown
  const [provinsiList, setProvinsiList] = useState([]);
  const [kotaList, setKotaList] = useState({ ktp: [], domisili: [] });
  const [kecamatanList, setKecamatanList] = useState({ ktp: [], domisili: [] });
  const [kelurahanList, setKelurahanList] = useState({ ktp: [], domisili: [] });

  // 1. Generic Handler
  const handleChange = (section, field, value) => {
    setForm(prev => ({
      ...prev,
      [section]: { ...prev[section], [field]: value },
    }));
  };

  const handleAlamatChange = (type, field, value) => {
    setForm(prev => ({
      ...prev,
      alamat: {
        ...prev.alamat,
        [type]: { ...prev.alamat[type], [field]: value },
      },
    }));
  };

  const handleSameAddress = (checked) => {
    setForm(prev => ({
      ...prev,
      sameAddress: checked,
      alamat: {
        ...prev.alamat,
        domisili: checked 
          ? { ...prev.alamat.ktp, ownership_status: prev.alamat.domisili.ownership_status } 
          : prev.alamat.domisili
      }
    }));
  };

  // 2. Cascading Logic (Alamat)
  useEffect(() => {
    if (token) {
      axios.get("http://localhost:5000/anggota/kodepos/provinsi", { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setProvinsiList(res.data))
        .catch(err => console.error("Provinsi error:", err));
    }
  }, [token]);

  const handleProvinsiSelect = (type, value) => {
    handleAlamatChange(type, "provinsi", value);
    axios.get(`http://localhost:5000/anggota/kodepos/kota?provinsi=${value}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setKotaList(prev => ({ ...prev, [type]: res.data })));
  };

  const handleKotaSelect = (type, value) => {
    handleAlamatChange(type, "kota", value);
    axios.get(`http://localhost:5000/anggota/kodepos/kecamatan?kota=${value}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setKecamatanList(prev => ({ ...prev, [type]: res.data })));
  };

  const handleKecamatanSelect = (type, value) => {
    handleAlamatChange(type, "kecamatan", value);
    axios.get(`http://localhost:5000/anggota/kodepos/kelurahan?kecamatan=${value}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setKelurahanList(prev => ({ ...prev, [type]: res.data })));
  };

  const handleKelurahanSelect = (type, value) => {
    handleAlamatChange(type, "desa", value);
    axios.get(`http://localhost:5000/anggota/kodepos/kodepos?kelurahan=${value}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(res => handleAlamatChange(type, "kodepos", res.data[0]?.kodepos || ""));
  };

const handleSubmit = async (e) => {
    e.preventDefault();

    // 1. Ambil UID & Validasi Sesi
    const uid = user?.user_id || user?.id;

    if (!uid) {
      console.error("UID tidak ditemukan. User object:", user);
      return alert("Sesi habis atau ID User tidak terbaca. Silakan logout dan login kembali.");
    }

    // 2. Clone Form ke Payload
    const payload = JSON.parse(JSON.stringify(form));

    // 3. Logic Alamat (Kerjakan ini sebelum injeksi UID agar data domisili sinkron)
    if (payload.sameAddress) {
      const currentDomisiliOwnership = payload.alamat.domisili.ownership_status;
      payload.alamat.domisili = { 
        ...payload.alamat.ktp, 
        ownership_status: currentDomisiliOwnership 
      };
    }

    // 4. Injeksi UID (created_by) secara massal & Bersihkan Data
    const prepareSection = (obj) => {
      if (!obj) return;
      obj.created_by = uid;
      
      // Bersihkan string kosong jadi null (Penting untuk PostgreSQL tipe Integer/Date)
      Object.keys(obj).forEach(key => {
        if (obj[key] === "") obj[key] = null;
      });
    };

    prepareSection(payload.anggota);
    prepareSection(payload.pekerjaan);
    prepareSection(payload.kontak_darurat);
    prepareSection(payload.alamat.ktp);
    prepareSection(payload.alamat.domisili);

    // 5. Logic Pasangan
    const status = payload.anggota.statuspernikahan?.toUpperCase();
    payload.anggota.statuspernikahan = status;

    if (status === "MENIKAH") {
      prepareSection(payload.pasangan);
    } else {
      payload.pasangan = null; // Kirim null agar backend tahu tidak perlu insert pasangan
    }

    // 6. Validasi tipe data khusus (Gaji harus angka)
    if (payload.pekerjaan.gaji_bulanan) {
      payload.pekerjaan.gaji_bulanan = Number(payload.pekerjaan.gaji_bulanan);
    }

    console.log("SENDING PAYLOAD:", payload);

    // 7. Eksekusi Request
    try {
      const res = await axios.post("http://localhost:5000/anggota/identitas", payload, {
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      alert("Identitas Berhasil Disimpan!");
      if (onSuccess) onSuccess(res.data.anggota_id);
      
      // Redirect ke halaman berkas dengan ID anggota yang baru dibuat
      navigate(`/account/aplikasi-baru/berkas/${res.data.anggota_id}`);
      
    } catch (err) {
      console.error("Submit Error:", err);
      const errorMsg = err.response?.data?.error || err.response?.data?.message || "Gagal simpan data ke server";
      alert(errorMsg);
    }
  };

  return (
  <div className="form-container">
    <h1>Data Lengkap Pengajuan Kredit</h1>
    <form className="form-box" onSubmit={handleSubmit}>

      {/* SECTION: DATA ANGGOTA */}
      <section>
        <h3>Data Utama Anggota</h3>
        <div className="form-row">
          <div className="field-group">
            <label>No KTP</label>
            <input type="text" value={form.anggota.anggota_ktp} onChange={(e) => handleChange("anggota", "anggota_ktp", e.target.value)} required />
          </div>
          <div className="field-group">
            <label>Nama Lengkap</label>
            <input type="text" value={form.anggota.anggota_nama} onChange={(e) => handleChange("anggota", "anggota_nama", e.target.value)} required />
          </div>
        </div>

        <div className="form-row">
          <div className="field-group">
            <label>Jenis Kelamin</label>
            <select value={form.anggota.jeniskelamin} onChange={(e) => handleChange("anggota", "jeniskelamin", e.target.value)} required>
              <option value="">-- Pilih --</option>
              <option value="LAKI-LAKI">LAKI-LAKI</option>
              <option value="PEREMPUAN">PEREMPUAN</option>
            </select>
          </div>
          <div className="field-group">
            <label>Status Pernikahan</label>
            <select value={form.anggota.statuspernikahan} onChange={(e) => handleChange("anggota", "statuspernikahan", e.target.value)}>
              <option value="">-- Pilih --</option>
              <option value="MENIKAH">MENIKAH</option>
              <option value="BELUM MENIKAH">BELUM MENIKAH</option>
              <option value="CERAI HIDUP">CERAI HIDUP</option>
              <option value="CERAI MATI">CERAI MATI</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="field-group">
            <label>Tempat Lahir</label>
            <input type="text" placeholder="Tempat" value={form.anggota.tempatlahir} onChange={(e) => handleChange("anggota", "tempatlahir", e.target.value)} />
          </div>
          <div className="field-group">
            <label>Tanggal Lahir</label>
            <input type="date" value={form.anggota.tanggallahir} onChange={(e) => handleChange("anggota", "tanggallahir", e.target.value)} />
          </div>
        </div>

        <div className="form-row">
          <div className="field-group">
            <label>No Telepon</label>
            <input type="text" placeholder="0812..." value={form.anggota.notelp} onChange={(e) => handleChange("anggota", "notelp", e.target.value)} />
          </div>
          <div className="field-group">
            <label>Email</label>
            <input type="email" placeholder="contoh@mail.com" value={form.anggota.email} onChange={(e) => handleChange("anggota", "email", e.target.value)} />
          </div>
        </div>
      </section>

      {/* SECTION: DATA PASANGAN (Conditional) */}
      {form.anggota.statuspernikahan === "MENIKAH" && (
        <section>
          <h3>Data Pasangan</h3>
          <div className="form-row">
            <div className="field-group">
              <label>No KTP Pasangan</label>
              <input type="text" value={form.pasangan.pasangan_ktp} onChange={(e) => handleChange("pasangan", "pasangan_ktp", e.target.value)} />
            </div>
            <div className="field-group">
              <label>Nama Pasangan</label>
              <input type="text" value={form.pasangan.pasangan_nama} onChange={(e) => handleChange("pasangan", "pasangan_nama", e.target.value)} required />
            </div>
          </div>
          <div className="form-row">
            <div className="field-group">
              <label>Pekerjaan Pasangan</label>
              <input type="text" value={form.pasangan.pasangan_pekerjaan} onChange={(e) => handleChange("pasangan", "pasangan_pekerjaan", e.target.value)} />
            </div>
            <div className="field-group">
              <label>No Telepon Pasangan</label>
              <input type="text" value={form.pasangan.notelp} onChange={(e) => handleChange("pasangan", "notelp", e.target.value)} />
            </div>
          </div>
        </section>
      )}

      {/* SECTION: ALAMAT KTP */}
      <section>
        <h3>Alamat Sesuai KTP</h3>
        <div className="form-row full-width">
          <div className="field-group">
            <label>Alamat Lengkap</label>
            <textarea value={form.alamat.ktp.alamat_lengkap} onChange={(e) => handleAlamatChange("ktp", "alamat_lengkap", e.target.value)} />
          </div>
        </div>
        <div className="form-row">
          <div className="field-group">
            <label>Provinsi</label>
            <select value={form.alamat.ktp.provinsi} onChange={(e) => handleProvinsiSelect("ktp", e.target.value)}>
              <option value="">Pilih Provinsi</option>
              {provinsiList.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div className="field-group">
            <label>Kota/Kabupaten</label>
            <select value={form.alamat.ktp.kota} onChange={(e) => handleKotaSelect("ktp", e.target.value)}>
              <option value="">Pilih Kota</option>
              {kotaList.ktp?.map(k => <option key={k} value={k}>{k}</option>)}
            </select>
          </div>
        </div>
        <div className="form-row">
          <div className="field-group">
            <label>Kecamatan</label>
            <select value={form.alamat.ktp.kecamatan} onChange={(e) => handleKecamatanSelect("ktp", e.target.value)}>
              <option value="">Pilih Kecamatan</option>
              {kecamatanList.ktp?.map(k => <option key={k} value={k}>{k}</option>)}
            </select>
          </div>
          <div className="field-group">
            <label>Kelurahan/Desa</label>
            <select value={form.alamat.ktp.desa} onChange={(e) => handleKelurahanSelect("ktp", e.target.value)}>
              <option value="">Pilih Kelurahan</option>
              {kelurahanList.ktp?.map(k => <option key={k} value={k}>{k}</option>)}
            </select>
          </div>
        </div>
        <div className="form-row">
          <div className="field-group">
            <label>RT / RW</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input type="text" placeholder="RT" value={form.alamat.ktp.rt} onChange={(e) => handleAlamatChange("ktp", "rt", e.target.value)} />
              <input type="text" placeholder="RW" value={form.alamat.ktp.rw} onChange={(e) => handleAlamatChange("ktp", "rw", e.target.value)} />
            </div>
          </div>
          <div className="field-group">
            <label>Kode Pos</label>
            <input type="text" value={form.alamat.ktp.kodepos} readOnly />
          </div>
        </div>
      </section>

      {/* TOGGLE ALAMAT DOMISILI */}
      <div className="checkbox-group">
        <input type="checkbox" id="sameAddress" checked={form.sameAddress} onChange={(e) => handleSameAddress(e.target.checked)} />
        <label htmlFor="sameAddress">Alamat Domisili sama dengan KTP</label>
      </div>

      {!form.sameAddress && (
        <section>
          <h3>Alamat Domisili</h3>
          <div className="form-row full-width">
            <div className="field-group">
              <label>Alamat Lengkap Domisili</label>
              <textarea value={form.alamat.domisili.alamat_lengkap} onChange={(e) => handleAlamatChange("domisili", "alamat_lengkap", e.target.value)} />
            </div>
          </div>
          <div className="form-row">
            <div className="field-group">
              <label>Provinsi</label>
              <select value={form.alamat.domisili.provinsi} onChange={(e) => handleProvinsiSelect("domisili", e.target.value)}>
                <option value="">Pilih Provinsi</option>
                {provinsiList.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div className="field-group">
              <label>Kota/Kabupaten</label>
              <select value={form.alamat.domisili.kota} onChange={(e) => handleKotaSelect("domisili", e.target.value)}>
                <option value="">Pilih Kota</option>
                {kotaList.domisili?.map(k => <option key={k} value={k}>{k}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
          <div className="field-group">
            <label>Kecamatan Domisili</label>
            <select value={form.alamat.domisili.kecamatan} onChange={(e) => handleKecamatanSelect("domisili", e.target.value)}>
              <option value="">Pilih Kecamatan</option>
              {kecamatanList.domisili?.map(k => <option key={k} value={k}>{k}</option>)}
            </select>
          </div>
          <div className="field-group">
            <label>Kelurahan/Desa Domisili</label>
            <select value={form.alamat.domisili.desa} onChange={(e) => handleKelurahanSelect("domisili", e.target.value)}>
              <option value="">Pilih Kelurahan</option>
              {kelurahanList.domisili?.map(k => <option key={k} value={k}>{k}</option>)}
            </select>
          </div>
        </div>
        <div className="form-row">
          <div className="field-group">
            <label>Kode Pos Domisili</label>
            <input type="text" value={form.alamat.domisili.kodepos} readOnly />
          </div>
        </div>
        </section>
      )}

      {/* SECTION: KONTAK DARURAT */}
      <section>
        <h3>Kontak Darurat</h3>
        <div className="form-row">
          <div className="field-group">
            <label>Nama Kontak</label>
            <input type="text" value={form.kontak_darurat.kontak_nama} onChange={(e) => handleChange("kontak_darurat", "kontak_nama", e.target.value)} required />
          </div>
          <div className="field-group">
            <label>Hubungan</label>
            <input type="text" value={form.kontak_darurat.relationship} onChange={(e) => handleChange("kontak_darurat", "relationship", e.target.value)} required />
          </div>
          <div className="field-group">
            <label>No Telepon</label>
            <input type="text" value={form.kontak_darurat.notelp} onChange={(e) => handleChange("kontak_darurat", "notelp", e.target.value)} />
          </div>
        </div>
      </section>

      {/* SECTION: PEKERJAAN */}
      <section>
        <h3>Data Pekerjaan</h3>
        <div className="form-row">
          <div className="field-group">
            <label>Jabatan</label>
            <input type="text" value={form.pekerjaan.jabatan} onChange={(e) => handleChange("pekerjaan", "jabatan", e.target.value)} required />
          </div>
          <div className="field-group">
            <label>Nama Perusahaan</label>
            <input type="text" value={form.pekerjaan.perusahaan_nama} onChange={(e) => handleChange("pekerjaan", "perusahaan_nama", e.target.value)} required />
          </div>
        </div>
        <div className="form-row full-width">
          <div className="field-group">
            <label>Alamat Perusahaan</label>
            <textarea value={form.pekerjaan.perusahaan_alamat} onChange={(e) => handleChange("pekerjaan", "perusahaan_alamat", e.target.value)} />
          </div>
        </div>
        <div className="form-row">
          <div className="field-group">
            <label>Gaji Bulanan</label>
            <input type="number" value={form.pekerjaan.gaji_bulanan} onChange={(e) => handleChange("pekerjaan", "gaji_bulanan", e.target.value)} />
          </div>
          <div className="field-group">
            <label>Mulai Bekerja</label>
            <input type="date" value={form.pekerjaan.mulai_bekerja} onChange={(e) => handleChange("pekerjaan", "mulai_bekerja", e.target.value)} />
          </div>
        </div>
      </section>

      <div className="form-actions">
        <button type="submit" className="btn-primary" style={{ width: '100%' }}>
          SIMPAN & LANJUT UPLOAD BERKAS
        </button>
      </div>
    </form>
  </div>
);
}