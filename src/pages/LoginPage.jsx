import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post("http://localhost:5000/auth/login", {
        username,
        password,
      });

      // Ambil token dan user data dari response backend
      const { token, user } = res.data;

      // Kirim keduanya ke AuthContext
      login(token, user);

      navigate("/home");
    } catch (err) {
      console.error("Login gagal:", err);
      alert(err.response?.data?.message || "Login gagal, cek username/password");
    } finally {
      setLoading(false);
    }
  };

  return (
    // Kita pakai utility style inline untuk memaksa box login di tengah layar
    <div className="form-container" style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      justifyContent: 'center', 
      minHeight: '80vh',
      maxWidth: '450px' // Login box jangan lebar-lebar
    }}>
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1>Selamat Datang</h1>
        <p style={{ color: 'var(--text-muted)' }}>Silakan login untuk mengelola pengajuan</p>
      </div>

      <form className="form-box" onSubmit={handleSubmit}>
        <section style={{ paddingBottom: '0', borderBottom: 'none' }}>
          <div className="form-row full-width">
            <div className="field-group">
              <label>Username</label>
              <input
                type="text"
                placeholder="Masukkan username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-row full-width">
            <div className="field-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="btn-primary" 
            style={{ width: '100%', marginTop: '10px' }}
            disabled={loading}
          >
            {loading ? "MENGOTENTIKASI..." : "LOGIN SEKARANG"}
          </button>
        </section>
      </form>
      
      <p style={{ 
        textAlign: 'center', 
        marginTop: '20px', 
        fontSize: '0.85rem', 
        color: 'var(--text-muted)' 
      }}>
        &copy; 2026 Koperasi Digital v1.0
      </p>
    </div>
  );
}