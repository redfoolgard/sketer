import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Inquiry() {
  const { token } = useAuth();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCabang, setSelectedCabang] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchInquiry();
  }, [token]);

  const fetchInquiry = async () => {
    try {
      const res = await axios.get("http://localhost:5000/inquiry/global-inquiry", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setData(res.data);
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const formatStatus = (item) => {
    const s = (item.display_status || "").toUpperCase();
    if (s === "ACTIVE" || s === "DONE") {
      return "GLV (ACTIVE)";
    }
    return s || "PENDING";
  };

  const getStatusClass = (status) => {
    const s = (status || "").toUpperCase();
    if (s.includes("RCA")) return "status-rca";
    if (s.includes("APR")) return "status-apr";
    if (s.includes("GLV") || s.includes("ACTIVE")) return "status-glv";
    if (s.includes("RJC") || s.includes("REJECT")) return "status-rjc";
    return "status-default";
  };

  const filteredData = data.filter((item) => {
    const matchNama = item.anggota_nama?.toLowerCase().includes(searchTerm.toLowerCase());
    // Filter cabang jika kolomnya tersedia di data backend
    const matchCabang = selectedCabang === "" || item.cabang_nama === selectedCabang;
    return matchNama && matchCabang;
  });

  if (loading) return <div className="main-content"><h1>⌛ Memuat Data...</h1></div>;

  return (
    <div className="main-content">
      <div className="form-container">
        <header style={{ marginBottom: '20px' }}>
          <h1>🔍 Inquiry Tracking System</h1>
          <p className="text-muted">Klik pada kolom untuk melihat detail spesifik</p>
        </header>

        {/* --- FILTER SECTION --- */}
        <div className="form-box" style={{ marginBottom: '20px', padding: '20px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 100px', gap: '20px', alignItems: 'end' }}>
            <div className="field-group">
              <label style={{ fontWeight: 'bold', marginBottom: '8px', display: 'block' }}>Cari Nama Debitur</label>
              <input 
                type="text" 
                placeholder="Contoh: Aditya..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input"
                style={{ width: '100%' }}
              />
            </div>
            <div className="field-group">
              <label style={{ fontWeight: 'bold', marginBottom: '8px', display: 'block' }}>Wilayah / Cabang</label>
              <select 
                className="form-input" 
                style={{ width: '100%' }}
                value={selectedCabang}
                onChange={(e) => setSelectedCabang(e.target.value)}
              >
                <option value="">Semua Cabang</option>
                <option value="CIKANDE">Cikande</option>
                <option value="SERANG">Serang</option>
              </select>
            </div>
            <button 
              className="btn-primary" 
              style={{ height: '42px', width: '100%' }}
              onClick={() => {setSearchTerm(""); setSelectedCabang("");}}
            >
              Reset
            </button>
          </div>
        </div>

        {/* --- TABLE SECTION --- */}
        <div className="form-box" style={{ padding: "0" }}>
          <table className="approval-table">
            <thead>
              <tr>
                <th style={{ width: '50px' }}>ID</th>
                <th>Nama Debitur</th>
                <th>Alamat (Klik Detail)</th>
                <th style={{ textAlign: 'right' }}>Plafon</th>
                <th style={{ textAlign: 'center' }}>Status Terakhir</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((item) => (
                <tr key={item.kredit_id}>
                  <td className="text-muted">#{item.kredit_id}</td>
                  
                  {/* 1. Klik Nama -> Profile */}
                  <td 
                    className="clickable-cell text-primary-bold"
                    onClick={() => navigate(`/anggota/profile/${item.anggota_id}`)}
                  >
                    {item.anggota_nama}
                  </td>

                  {/* 2. Klik Alamat -> Detail Lokasi/Investigasi */}
                  <td 
                    className="clickable-cell text-muted address-cell" 
                    style={{ 
                      fontSize: '0.8rem', 
                      cursor: 'pointer',
                      textDecoration: 'underline' 
                    }}
                    onClick={() => navigate(`/inquiry/address-detail/${item.kredit_id}`)}
                  >
                    {item.alamat || "Lihat Koordinat/Survey"}
                  </td>

                  {/* 3. Klik Plafon -> Financial/Amortisasi */}
                  <td 
                    className="clickable-cell text-success-bold" 
                    style={{ textAlign: 'right' }}
                    onClick={() => navigate(`/kredit/financial-detail/${item.kredit_id}`)}
                  >
                    Rp {parseFloat(item.pinjaman || 0).toLocaleString("id-ID")}
                  </td>

                  {/* 4. Klik Status -> History Workflow */}
                  <td style={{ textAlign: 'center' }}>
                    <span 
                      className={`badge-workflow ${getStatusClass(item.display_status)}`}
                      onClick={() => navigate(`/workflow/result/${item.display_status}/${item.kredit_id}`)}
                      style={{ cursor: 'pointer' }}
                    >
                      {formatStatus(item)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}