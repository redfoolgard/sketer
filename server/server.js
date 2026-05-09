// server.js
import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import { authenticateToken } from "./middleware/authMiddleware.js";

// import semua route
import prospekRoutes from "./routes/prospek.js";
import surveyRoutes from "./routes/survey.js";
import agentRoutes from "./routes/agents.js";
import anggotaRoutes from "./routes/anggota.js";
import berkasRoutes from "./routes/berkas.js";
import kreditRoutes from "./routes/kredit.js";
import potonganRoutes from "./routes/potongan.js";
import investigasiRoutes from "./routes/investigasi.js";
import disbursementRoutes from "./routes/disbursement.js";
import inquiryRoutes from "./routes/inquiry.js";


const app = express();

// 1. MIDDLEWARE GLOBAL
app.use(cors());
app.use(express.json());

// 2. ROUTE PUBLIC (Tanpa Login)
app.use("/auth", authRoutes);

// 3. ROUTE PRIVATE (Wajib Login)
// Tambahkan authenticateToken di sini agar semua route di bawahnya aman
app.use("/agents", authenticateToken, agentRoutes); 
app.use("/prospek", authenticateToken, prospekRoutes);
app.use("/survey", authenticateToken, surveyRoutes);
app.use("/anggota", authenticateToken, anggotaRoutes); 
app.use("/berkas", authenticateToken, berkasRoutes);
app.use("/kredit", authenticateToken, kreditRoutes);
app.use("/potongan", authenticateToken, potonganRoutes);
app.use("/investigasi", authenticateToken, investigasiRoutes);
app.use("/uploads", express.static("uploads"));
app.use("/disbursement", authenticateToken, disbursementRoutes);
app.use("/inquiry", authenticateToken, inquiryRoutes);

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server jalan di http://localhost:${PORT}`);
});