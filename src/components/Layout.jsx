import { useState } from "react";
import Sidebar from "./Sidebar";
import "../styles/global.css";

export default function Layout({ children }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className={`layout ${collapsed ? "collapsed" : ""}`}>
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      <main className="main-content">
        {children}
      </main>
    </div>
  );
}
