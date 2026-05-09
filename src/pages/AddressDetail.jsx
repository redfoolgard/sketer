import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

export default function AddressDetail() {
  const { id } = useParams(); // id ini adalah kredit_id dari URL
  const { token } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAddress = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/inquiry/address-detail/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setData(res.data);
      } catch (err) {
        console.error("Gagal load detail alamat:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAddress();
  }, [id, token]);

  if (loading) return <div className="main-content"><h1>⌛ Memuat Lokasi...</h1></div>;
  if (!data) return <div className="main-content"><h1>❌ Data tidak ditemukan</h1></div>;

  return (
    <div className="main-content">
      <div className="form-container">
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h1>📍 Detail Lokasi Debitur</h1>
            <p className="text-muted">Nama Anggota: <strong>{data.anggota_nama}</strong></p>
          </div>
          <button className="btn-primary" onClick={() => navigate(-1)}>Kembali</button>
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          {/* KARTU ALAMAT KTP */}
          <div className="form-box">
            <h3 style={{ borderBottom: '2px solid #eee', paddingBottom: '10px' }}>🏠 Alamat Sesuai KTP</h3>
            <div style={{ marginTop: '15px' }}>
              <p><strong>Jalan:</strong> {data.ktp_jalan || "-"}</p>
              <p><strong>RT/RW:</strong> {data.ktp_rt}/{data.ktp_rw}</p>
              <p><strong>Kel/Kec:</strong> {data.ktp_kelurahan} / {data.ktp_kecamatan}</p>
              <p><strong>Kota/Prov:</strong> {data.ktp_kota} / {data.ktp_provinsi}</p>
              <p><strong>Kodepos:</strong> {data.ktp_kodepos}</p>
            </div>
          </div>

          {/* KARTU ALAMAT DOMISILI */}
          <div className="form-box">
            <h3 style={{ borderBottom: '2px solid #eee', paddingBottom: '10px' }}>📍 Alamat Domisili</h3>
            <div style={{ marginTop: '15px' }}>
              <p><strong>Jalan:</strong> {data.dom_jalan || "-"}</p>
              <p><strong>RT/RW:</strong> {data.dom_rt}/{data.dom_rw}</p>
              <p><strong>Kel/Kec:</strong> {data.dom_kelurahan} / {data.dom_kecamatan}</p>
              <p><strong>Kota/Prov:</strong> {data.dom_kota} / {data.dom_provinsi}</p>
              <p><strong>Ownership:</strong> <span className="badge-workflow status-apr">{data.dom_status}</span></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}