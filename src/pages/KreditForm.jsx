import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useParams, useNavigate } from "react-router-dom";

const hitungUsia = (tanggalLahir) => {
  if (!tanggalLahir) return "";
  const lahir = new Date(tanggalLahir);
  const sekarang = new Date();
  let usia = sekarang.getFullYear() - lahir.getFullYear();
  const bulan = sekarang.getMonth() - lahir.getMonth();
  if (bulan < 0 || (bulan === 0 && sekarang.getDate() < lahir.getDate())) {
    usia--;
  }
  return usia;
};

export default function KreditForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const currentUserId = user?.user_id || user?.id || null;

  const [anggotaData, setAnggotaData] = useState(null);
  const [agents, setAgents] = useState([]); 
  const [loading, setLoading] = useState(false);

  const [bankbpjs, setBankbpjs] = useState({
    bank_nama: "", nokartuatm: "", bank_pin: "", bank_pemilik: "",
    banking_saldo: 0, no_bpjs: "", bpjs_pemilik: "", bpjs_saldo: 0
  });

  const [kredit, setKredit] = useState({
    agen_flag: false, agent_id: "", pinjaman: "", tenor: "", bunga: "2.5",
    tujuan: "", survey_date: "",
    kredit_mulai: "", kredit_akhir: ""
  });

  // Fetch Initial Data
  useEffect(() => {
    if (!token) return;

    const fetchInitialData = async () => {
      setLoading(true);
      try {
        const [resAgents, resAnggota] = await Promise.all([
          axios.get(`http://localhost:5000/agents`, { headers: { Authorization: `Bearer ${token}` } }),
          id ? axios.get(`http://localhost:5000/berkas/anggotabundel2/${id}`, { headers: { Authorization: `Bearer ${token}` } }) : null
        ]);
        
        setAgents(resAgents.data);
        if (resAnggota) {
          setAnggotaData(resAnggota.data.anggota || resAnggota.data);
        }
      } catch (e) {
        console.error("Gagal ambil data", e);
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, [id, token]);

  // Auto-hitung tanggal berakhir
  useEffect(() => {
    if (kredit.kredit_mulai && kredit.tenor) {
      const mulai = new Date(kredit.kredit_mulai);
      mulai.setMonth(mulai.getMonth() + parseInt(kredit.tenor));
      setKredit(prev => ({ ...prev, kredit_akhir: mulai.toISOString().split('T')[0] }));
    }
  }, [kredit.kredit_mulai, kredit.tenor]);

  // LOGIKA HITUNGAN POTONGAN (SYNC DENGAN BACKEND BUNDEL 3)
  const p = parseFloat(kredit.pinjaman) || 0;
  const t = parseInt(kredit.tenor) || 0;
  const b = parseFloat(kredit.bunga) || 0;

  const angsuranPerBulan = (p > 0 && t > 0) ? (p / t) + (p * (b / 100)) : 0;
  
  // Detail Rincian Sesuai Backend
  const potTabungan = p * 0.02;
  const potAsuransi = p * 0.02;
  const potAdmin = kredit.agen_flag ? p * 0.05 : p * 0.06;
  const komisiAgen = kredit.agen_flag ? p * 0.01 : 0;
  
  const totalPotongan = potTabungan + potAsuransi + potAdmin + komisiAgen;
  const terimaBersih = p - totalPotongan;

  const handleBankChange = (field, value) => setBankbpjs(prev => ({ ...prev, [field]: value }));
  
  const handleKreditChange = (field, value) => {
    setKredit(prev => ({
      ...prev,
      [field]: value,
      ...(field === "agen_flag" && value === false ? { agent_id: "" } : {})
    }));
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  if (!id) return alert("ID Anggota tidak ditemukan!");

  try {
    // Hapus kredit_status dari spread operator jika masih ada
    const { kredit_status, ...kreditTanpaStatus } = kredit;

    const payload = {
      anggota_id: id,
      bankbpjs: { ...bankbpjs, created_by: currentUserId },
      kredit: { 
        ...kreditTanpaStatus, // Gunakan data yang sudah dibersihkan
        angsuran: angsuranPerBulan, 
        inputer_user_id: currentUserId, 
        created_by: currentUserId 
      }
    };

    await axios.post("http://localhost:5000/kredit", payload, {
      headers: { Authorization: `Bearer ${token}` }
    });

    alert("🔥 DATA BUNDEL 3 BERHASIL DISIMPAN!");
    navigate("/home");
  } catch (err) {
    alert(err.response?.data?.error || "Gagal menyimpan data Bundel 3");
  }
};

  return (
    <div className="form-container">
      <h1>Data Keuangan & Rencana Kredit</h1>

      <div className="info-header-box">
        <label className="label-status">DEBITUR TERPILIH</label>
        {id ? (
          <>
            <h2>{loading ? "Memuat..." : anggotaData ? `${anggotaData.anggota_nama} [${anggotaData.anggota_ktp}]` : "Data tidak ditemukan"}</h2>
            <p>Usia: {hitungUsia(anggotaData?.tanggallahir)} Thn | {anggotaData?.tempatlahir || "-"}</p>
          </>
        ) : (
          <div className="alert-warning">⚠️ Silakan pilih anggota terlebih dahulu.</div>
        )}
      </div>

      <form className="form-box" onSubmit={handleSubmit}>
        <section>
          <h3>🏦 Informasi Perbankan & BPJS</h3>
          <div className="form-row">
            <div className="field-group">
              <label>Nama Bank*</label>
              <input type="text" value={bankbpjs.bank_nama} onChange={(e) => handleBankChange("bank_nama", e.target.value)} required placeholder="Contoh: Bank Mandiri" />
            </div>
            <div className="field-group">
              <label>Nama Pemilik Rekening</label>
              <input type="text" value={bankbpjs.bank_pemilik} onChange={(e) => handleBankChange("bank_pemilik", e.target.value)} placeholder="Sesuai Buku Tabungan" />
            </div>
          </div>
          <div className="form-row">
            <div className="field-group">
              <label>No. Kartu ATM</label>
              <input type="text" value={bankbpjs.nokartuatm} onChange={(e) => handleBankChange("nokartuatm", e.target.value)} placeholder="16 Digit No. Kartu" />
            </div>
            <div className="field-group">
              <label>PIN ATM</label>
              <input type="password" value={bankbpjs.bank_pin} onChange={(e) => handleBankChange("bank_pin", e.target.value)} placeholder="PIN" />
            </div>
            <div className="field-group">
              <label>Saldo Terakhir (IDR)</label>
              <input type="number" value={bankbpjs.banking_saldo} onChange={(e) => handleBankChange("banking_saldo", e.target.value)} />
            </div>
          </div>
          <div className="form-row">
            <div className="field-group">
              <label>No. BPJS Ketenagakerjaan</label>
              <input type="text" value={bankbpjs.no_bpjs} onChange={(e) => handleBankChange("no_bpjs", e.target.value)} placeholder="No. Peserta" />
            </div>
            <div className="field-group">
              <label>Pemilik BPJS</label>
              <input type="text" value={bankbpjs.bpjs_pemilik} onChange={(e) => handleBankChange("bpjs_pemilik", e.target.value)} />
            </div>
            <div className="field-group">
              <label>Saldo JHT (IDR)</label>
              <input type="number" value={bankbpjs.bpjs_saldo} onChange={(e) => handleBankChange("bpjs_saldo", e.target.value)} />
            </div>
          </div>
        </section>

        <section>
          <h3>💰 Rencana Pinjaman</h3>
          <div className="form-row">
            <div className="field-group">
               <div className="checkbox-group">
                <input type="checkbox" id="agen" checked={kredit.agen_flag} onChange={(e) => handleKreditChange("agen_flag", e.target.checked)} />
                <label htmlFor="agen">Gunakan Jasa Agen / Mediator</label>
              </div>
            </div>
            {kredit.agen_flag && (
              <div className="field-group">
                <label>Pilih Agen*</label>
                <select value={kredit.agent_id} onChange={(e) => handleKreditChange("agent_id", e.target.value)} required>
                  <option value="">-- Pilih Agen --</option>
                  {agents.map((ag) => (
                    <option key={ag.agent_id} value={ag.agent_id}>{ag.nama_agent}</option>
                  ))}
                </select>
            </div>
            )}
          </div>

          <div className="form-row">
            <div className="field-group">
              <label>Plafon Pinjaman</label>
              <input type="number" value={kredit.pinjaman} onChange={(e) => handleKreditChange("pinjaman", e.target.value)} required placeholder="Rp" />
            </div>
            <div className="field-group">
              <label>Tenor (Bulan)</label>
              <input type="number" value={kredit.tenor} onChange={(e) => handleKreditChange("tenor", e.target.value)} required placeholder="Contoh: 12" />
            </div>
            <div className="field-group">
              <label>Bunga (% Flat/Bulan)</label>
              <input type="number" step="0.01" value={kredit.bunga} onChange={(e) => handleKreditChange("bunga", e.target.value)} required />
            </div>
          </div>

          <div className="estimation-box">
            <p className="estimation-label">ESTIMASI ANGSURAN PER BULAN</p>
            <h2 className="estimation-value">
              Rp {Math.round(angsuranPerBulan).toLocaleString('id-ID')}
            </h2>
            <div className="rincian-disbursement">
               <div className="rincian-item">
                  <span>Tabungan (2%) + Asuransi (2%)</span>
                  <span className="minus">- Rp {(potTabungan + potAsuransi).toLocaleString('id-ID')}</span>
               </div>
               <div className="rincian-item">
                  <span>Biaya Admin ({kredit.agen_flag ? '5%' : '6%'})</span>
                  <span className="minus">- Rp {potAdmin.toLocaleString('id-ID')}</span>
               </div>
               {kredit.agen_flag && (
                 <div className="rincian-item">
                    <span>Komisi Agen (1%)</span>
                    <span className="minus">- Rp {komisiAgen.toLocaleString('id-ID')}</span>
                 </div>
               )}
               <div className="rincian-item bold border-top" style={{marginTop: '5px', paddingTop: '5px'}}>
                  <span>Total Potongan</span>
                  <span className="minus">Rp {totalPotongan.toLocaleString('id-ID')}</span>
               </div>
               <div className="rincian-item bold" style={{fontSize: '1.1em', color: '#2ecc71'}}>
                  <span>Terima Bersih (Cair)</span>
                  <span className="plus">Rp {terimaBersih.toLocaleString('id-ID')}</span>
               </div>
            </div>
          </div>

          <div className="form-row">
            <div className="field-group">
              <label>Tanggal Survey</label>
              <input type="date" value={kredit.survey_date} onChange={(e) => handleKreditChange("survey_date", e.target.value)} />
            </div>
            <div className="field-group">
              <label>Tujuan Pinjaman</label>
              <input type="text" value={kredit.tujuan} onChange={(e) => handleKreditChange("tujuan", e.target.value)} placeholder="Misal: Modal Usaha" />
            </div>
          </div>

          <div className="form-row">
            <div className="field-group">
              <label>Tanggal Kredit Mulai</label>
              <input type="date" value={kredit.kredit_mulai} onChange={(e) => handleKreditChange("kredit_mulai", e.target.value)} />
            </div>
            <div className="field-group">
              <label>Estimasi Kredit Berakhir</label>
              <input type="date" value={kredit.kredit_akhir} className="input-readonly" readOnly />
            </div>
          </div>
        </section>

        <button type="submit" className="btn-primary full-btn">
          💾 SIMPAN DATA KREDIT & SELESAI
        </button>
      </form>
    </div>
  );
}