import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import pool from "../db.js";

const router = express.Router();

// Sebaiknya taruh di file .env, ini sebagai fallback
const JWT_SECRET = process.env.JWT_SECRET || "secretKeyJWT";

router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  // 1. Validasi Input Kosong
  if (!username || !password) {
    return res.status(400).json({ 
      message: "Username dan password wajib diisi" 
    });
  }

  try {
    // 2. Cari User
    const result = await pool.query("SELECT * FROM users WHERE username = $1", [username]);
    
    if (result.rows.length === 0) {
      // Gunakan pesan generic "Invalid credentials" jika ingin lebih secure
      return res.status(401).json({ message: "Username atau password salah" });
    }

    const user = result.rows[0];

    // 3. Verifikasi Password
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ message: "Username atau password salah" });
    }

    // 4. Buat JWT Token
    // Kita simpan user_id di payload token
    const token = jwt.sign(
      { 
        user_id: user.user_id, 
        username: user.username, 
        role: user.role 
      },
      JWT_SECRET,
      { expiresIn: "10h" }
    );

    // 5. Kirim Respon Lengkap (Token + User Info)
    // Inilah yang ditunggu frontend lu (AnggotaForm)
    res.json({
      message: "Login berhasil",
      token,
      user: {
        user_id: user.user_id,
        username: user.username,
        role: user.role
      }
    });

  } catch (err) {
    // Log error secara internal, kirim pesan ramah ke user
    console.error("Auth Error:", err.message);
    res.status(500).json({ 
      message: "Terjadi kesalahan internal pada server" 
    });
  }
});

export default router;