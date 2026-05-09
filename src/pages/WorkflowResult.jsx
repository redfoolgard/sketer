import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

export default function WorkflowResult() {
  const { id } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWorkflow = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/investigasi/workflow/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setData(res.data);
      } catch (err) {
        console.error("Gagal tarik workflow");
      } finally {
        setLoading(false);
      }
    };
    fetchWorkflow();
  }, [id, token]);

  if (loading) return <div className="main-content"><h1>⌛ Memuat Workflow...</h1></div>;
  if (!data) return <div className="main-content"><h1>❌ Data tidak ditemukan</h1></div>;

  // Helper untuk menentukan warna badge
  const getStatusClass = (status) => {
    const s = status?.toUpperCase();
    if (['APPROVED', 'COMPLETED', 'ACTIVE', 'APPROVE', 'READY_TO_DISBURSE'].includes(s)) return 'badge-approved';
    if (['REJECTED', 'RJC', 'TOLAK'].includes(s)) return 'badge-rejected';
    if (['RETURN', 'RETRY_SURVEY', 'PENDING_APPROVAL'].includes(s)) return 'badge-pending';
    return 'badge-muted'; 
  };

  // LOGIC HIERARCHY: Menentukan step mana yang harus tampil
  const isRcaDone = ['COMPLETED', 'APPROVE', 'APPROVED', 'READY_TO_DISBURSE', 'ACTIVE', 'REJECTED'].includes(data.rca_status?.toUpperCase());
  const isAprDone = ['APPROVED', 'APPROVE', 'READY_TO_DISBURSE', 'ACTIVE', 'REJECTED'].includes(data.apr_status?.toUpperCase());
  const isRejected = data.kredit_status === 'REJECTED' || data.apr_status === 'REJECTED' || data.rca_status === 'REJECTED';

  return (
    <div className="main-content">
      <div className="form-container">
        <header style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px', alignItems: 'center' }}>
          <div>
            <h1 style={{ margin: 0 }}>🔍 History Approval Kredit</h1>
            <p className="text-muted">ID Kredit: <strong>#{id}</strong> | Debitur: {data.anggota_nama}</p>
          </div>
          <button className="btn-outline" onClick={() => navigate(-1)}>⬅️ Kembali</button>
        </header>

        <div className="workflow-container">
          
          {/* STEP 1: RCA (INVESTIGASI) */}
          <section className="workflow-step">
            <div className="workflow-header">
              <span className="badge-workflow status-rca">RCA</span>
              <div className="workflow-title">
                <h3>Credit Investigation (RCA)</h3>
                <small>Petugas: {data.investigator_name || 'Menunggu Petugas'}</small>
              </div>
              <span className={`badge-status ${getStatusClass(data.rca_status)}`}>
                {data.rca_status || 'WAITING'}
              </span>
            </div>
            {data.rca_note && (
              <div className="note-box-simple">
                <strong>Catatan RCA:</strong> {data.rca_note}
              </div>
            )}
          </section>

          {/* STEP 2: APR (APPROVAL CABANG) - Tampil jika RCA sudah ada keputusan */}
          {isRcaDone && (
            <section className="workflow-step">
              <div className="workflow-header">
                <span className="badge-workflow status-apr">APR</span>
                <div className="workflow-title">
                  <h3>Branch Approval (APR)</h3>
                  <small>Keputusan Kepala Cabang</small>
                </div>
                <span className={`badge-status ${getStatusClass(data.apr_status)}`}>
                  {data.apr_status || 'WAITING'}
                </span>
              </div>
              {data.apr_note && (
                <div className="note-box-simple">
                  <strong>Catatan Kacab:</strong> {data.apr_note}
                </div>
              )}
            </section>
          )}

          {/* STEP 3: GLV (DISBURSEMENT) - Tampil jika APR sudah Approve atau sudah tahap Pencairan */}
          {(isAprDone || data.kredit_status === 'READY_TO_DISBURSE') && !isRejected && (
            <section className="workflow-step">
              <div className="workflow-header">
                <span className="badge-workflow status-glv">GLV</span>
                <div className="workflow-title">
                  <h3>Disbursement (GLV)</h3>
                  <small>Realisasi & Pencairan Dana</small>
                </div>
                <span className={`badge-status ${getStatusClass(data.kredit_status)}`}>
                  {data.kredit_status}
                </span>
              </div>
            </section>
          )}

          {/* EMERGENCY STEP: Jika Ditolak di tengah jalan */}
          {isRejected && (
            <section className="workflow-step rejected-step">
              <div className="workflow-header">
                <span className="badge-workflow status-rjc">RJC</span>
                <div className="workflow-title">
                  <h3 style={{ color: '#d32f2f' }}>Aplikasi Ditolak</h3>
                  <small>Proses Berhenti</small>
                </div>
                <span className="badge-status badge-rejected">REJECTED</span>
              </div>
            </section>
          )}

        </div>
      </div>
    </div>
  );
}