import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

export default function AnggotaProfile() {
  const { id } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFullProfile = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/inquiry/anggota-full-profile/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setProfile(res.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchFullProfile();
  }, [id, token]);

  if (loading) return <div className="main-content"><p>Loading Data Anggota...</p></div>;
  if (!profile) return <div className="main-content"><p>Data tidak ditemukan.</p></div>;

  return (
    <div className="main-content">
      <div className="form-container">
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
          <div>
            <h1>👤 Profil Lengkap Debitur</h1>
            <p style={{ color: 'var(--text-muted)' }}>ID Anggota: #{profile.anggota_id}</p>
          </div>
          <button className="btn-outline" onClick={() => navigate(-1)}>⬅️ Kembali</button>
        </header>

        {/* SECTION 1: IDENTITAS PRIBADI */}
        <div className="form-box">
          <section>
            <h3>🆔 Identitas Pribadi</h3>
            <div className="form-row">
              <div className="field-group">
                <label>Nama Lengkap</label>
                <input type="text" readOnly value={profile.anggota_nama} />
              </div>
              <div className="field-group">
                <label>No. KTP</label>
                <input type="text" readOnly value={profile.anggota_ktp} />
              </div>
              <div className="field-group">
                <label>No. Telepon</label>
                <input type="text" readOnly value={profile.notelp} />
              </div>
            </div>
          </section>

          {/* SECTION 2: ALAMAT (Looping KTP & Domisili) */}
          <section>
            <h3>📍 Alamat Terdaftar</h3>
            {profile.alamat?.map((al, index) => (
              <div key={index} style={{ marginBottom: '15px', padding: '15px', background: '#f9f9f9', borderRadius: '8px' }}>
                <p style={{ fontWeight: 'bold', fontSize: '0.8rem', color: 'var(--primary)' }}>TIPE: {al.alamat_type}</p>
                <p>{al.alamat_lengkap}, {al.kelurahan}, {al.kecamatan}, {al.kota}, {al.provinsi} - {al.kodepos}</p>
              </div>
            ))}
          </section>

          {/* SECTION 3: PASANGAN & KONTAK DARURAT */}
          <section>
            <div className="form-row">
              <div className="field-group">
                <h3>👩‍❤️‍👨 Data Pasangan</h3>
                <p><strong>Nama:</strong> {profile.pasangan_nama || "-"}</p>
                <p><strong>Pekerjaan:</strong> {profile.pasangan_pekerjaan || "-"}</p>
                <p><strong>Kontak:</strong> {profile.pasangan_telp || "-"}</p>
              </div>
              <div className="field-group">
                <h3>🚨 Kontak Darurat</h3>
                <p><strong>Nama:</strong> {profile.kontak_nama || "-"}</p>
                <p><strong>Hubungan:</strong> {profile.relationship || "-"}</p>
                <p><strong>Telp:</strong> {profile.kontak_telp || "-"}</p>
              </div>
            </div>
          </section>

          {/* SECTION 4: DATA PEKERJAAN */}
          <section>
            <h3>💼 Detail Pekerjaan</h3>
            <div className="form-row">
              <div className="field-group">
                <label>Jabatan</label>
                <p>{profile.jabatan || "-"}</p>
              </div>
              <div className="field-group">
                <label>Nama Perusahaan</label>
                <p>{profile.perusahaan_nama || "-"}</p>
              </div>
              <div className="field-group">
                <label>Gaji Bulanan</label>
                <p className="text-success-bold">Rp {Number(profile.gaji_bulanan || 0).toLocaleString('id-ID')}</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}