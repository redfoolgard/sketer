import React, { createContext, useContext, useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true); // Tambahkan loading state

  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user"); // Ambil data user mentah

    if (savedToken) {
      try {
        const decoded = jwtDecode(savedToken);
        
        // Cek Expired
        if (decoded.exp && decoded.exp * 1000 < Date.now()) {
          logout();
        } else {
          setToken(savedToken);
          // Gunakan data dari localStorage jika ada, kalau nggak ada baru pake hasil decode
          setUser(savedUser ? JSON.parse(savedUser) : decoded);
        }
      } catch (err) {
        console.error("Token invalid:", err);
        logout();
      }
    }
    setLoading(false);
  }, []);

  // ✅ TERIMA 2 PARAMETER: token dan userData
  const login = (jwtToken, userData) => {
    try {
      setToken(jwtToken);
      localStorage.setItem("token", jwtToken);

      // Jika backend ngirim objek user, kita pake itu. 
      // Kalau nggak, kita fallback ke hasil decode.
      const userToSet = userData || jwtDecode(jwtToken);
      
      setUser(userToSet);
      localStorage.setItem("user", JSON.stringify(userToSet));
    } catch (err) {
      console.error("Login Error:", err);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {!loading && children} 
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}