import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Sidebar from "./components/Sidebar";

import "./styles/global.css";
import LoginPage from "./pages/LoginPage";

// Pages - Marketing
import Home from "./pages/Home";
import Prospek from "./pages/Prospek";
import TambahProspekBaru from "./pages/TambahProspekBaru";
import Survey from "./pages/Survey";

// Pages - Account Acquisition
import AnggotaForm from "./pages/AnggotaForm";
import KreditForm from "./pages/KreditForm";
import BerkasForm from "./pages/berkas";
import InvestigasiForm from "./pages/InvestigasiForm";

// Pages - Approval Kredit
import DashboardApproval from "./pages/DashboardApproval";

// Pages - Disbursement / Pencairan via bendahara
import Disbursement from "./pages/Disbursement";

// Pages - Inquiry Detail
import Inquiry from "./pages/Inquiry"; 

    import AnggotaProfile from "./pages/AnggotaProfile";
    import AddressDetail from "./pages/AddressDetail";
    import KreditDetail from "./pages/KreditDetail";
    import WorkflowResult from "./pages/WorkflowResult";

// Layout khusus untuk handling Sidebar
function Layout({ children }) {
  const location = useLocation();
  const hideSidebar = ["/", "/login"].includes(location.pathname);

  return (
    <div className="layout">
      {!hideSidebar && <Sidebar />}
      <main className="main-content">{children}</main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Layout>
          <Routes>
            {/* Auth Section */}
            <Route path="/" element={<LoginPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/home" element={<Home />} />

            {/* Marketing Section */}
            <Route path="/marketing/prospek" element={<Prospek />} />
            <Route path="/marketing/prospek/tambah" element={<TambahProspekBaru />} />
            <Route path="/marketing/survey/kelola" element={<Survey />} />

            {/* Account Acquisition - Aplikasi Baru (Step 1) */}
            <Route path="/account/aplikasi-baru/anggota" element={<AnggotaForm />} />
             

            {/* Account Acquisition - Step 2 & 3 (Menggunakan ID dari Step 1) */}
            <Route path="/account/aplikasi-baru/berkas/:id" element={<BerkasForm />} />
            <Route path="/account/aplikasi-baru/kredit/:id" element={<KreditForm />} />

            {/* Credit Investigation - Step Final (Menggunakan Dropdown, Tanpa ID di URL) */}
            <Route path="/account/investigasi_kredit/investigasi" element={<InvestigasiForm />} />

            {/* Kepala Cabang Section */}
            <Route path="/kepala-cabang/approval" element={<DashboardApproval />} />

            {/* Bendahara Section */}
            <Route path="/bendahara/pencairan" element={<Disbursement />} />

            {/* INQUIRY SECTION */}
            <Route path="/inquiry" element={<Inquiry />} />
            <Route path="/inquiry/list" element={<Inquiry />} />            
                {/* 1. Halaman Profile Lengkap */}
                <Route path="/anggota/profile/:id" element={<AnggotaProfile />} />
               
                {/* 2. Halaman Alamat Lengkap */}
                <Route path="/inquiry/address-detail/:id" element={<AddressDetail />} />
                
                {/* 3. Halaman Transparansi Plafon/Kredit */}
                <Route path="/kredit/financial-detail/:id" element={<KreditDetail />} />

                {/* 4. Halaman Result Workflow */}
                <Route path="/workflow/result/:id" element={<WorkflowResult />} />
                <Route path="/workflow/result/:stage/:id" element={<WorkflowResult />} />
            
          </Routes>
        </Layout>
      </Router>
    </AuthProvider>
  );
}

export default App;