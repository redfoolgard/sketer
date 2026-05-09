const menuData = [
  {
    name: "Marketing",
    icon: "💼",
    route: "/marketing",
    roles: ["marketing", "admin"],
    children: [
      {
        name: "Prospek",
        route: "/marketing/prospek",
        icon: "📈",
        roles: ["marketing", "admin"],
        tables: [
          { name: "Tambah Prospek Baru", route: "/marketing/prospek/tambah" }
        ]
      },
      {
        name: "Survey",
        route: "/marketing/survey",
        icon: "📝",
        roles: ["marketing", "admin"],
        tables: [
          { name: "Kelola Survey", route: "/marketing/survey/kelola" }
        ]
      },
      {
        name: "Agen",
        route: "/marketing/agen",
        icon: "👥",
        roles: ["marketing", "admin"],
        tables: [
          { name: "Kelola Agen", route: "/marketing/agen/kelola" }
        ]
      }
    ]
  },
  {
    name: "Account Acquisition",
    icon: "📂",
    route: "/account",
    roles: ["admin"],
    children: [
      {
        name: "Aplikasi Baru",
        route: "/account/aplikasi-baru",
        icon: "🆕",
        roles: ["admin"],
       tables: [
          { name: "Anggota", route: "/account/aplikasi-baru/anggota" },
          { name: "Berkas", route: "/account/aplikasi-baru/berkas" },
          { name: "Kredit", route: "/account/aplikasi-baru/kredit" },
          
        ]
      },
      {
        name: "Investigasi Kredit",
        route: "/account/investigasi",
        icon: "🔍",
        roles: ["admin"],
        tables: [
          { name: "Proses Investigasi Credit", route: "/account/investigasi_kredit/investigasi" }
        ]
      },
      {
        name: "Kelola Aplikasi",
        route: "/account/kelola",
        icon: "⚙️",
        roles: ["admin"],
        tables: [
          { name: "Kelola Aplikasi", route: "/account/kelola/manage" }
        ]
      },
      {
        name: "Batal Aplikasi",
        route: "/account/batal",
        icon: "❌",
        roles: ["admin"],
        tables: [
          { name: "Batalkan Aplikasi", route: "/account/batal/cancel" }
        ]
      }
    ]
  },
  { name: "Akunting", route: "/akunting", icon: "💰", roles: ["admin"] },
  { name: "Kolektor", route: "/kolektor", icon: "📥", roles: ["kolektor", "admin"] },
  
  { 
    name: "Kepala Cabang", 
    icon: "🏢", 
    roles: ["kepala", "admin"],
    children: [
      {
        name: "Approval Kredit",
        route: "/kepala-cabang/approval",
        icon: "✅",
        roles: ["kepala", "admin"],
        tables: [
          { name: "Approval Kredit", route: "/kepala-cabang/approval" }
        ]
      }
    ]
  },
  { name: "Auditor", route: "/auditor", icon: "🔎", roles: ["auditor", "admin"] },
  { name: "Laporan", route: "/laporan", icon: "📊", roles: ["admin"] },
 { 
    name: "Bendahara", 
    icon: "💳", 
    roles: ["bendahara", "admin"],
    children: [
      { 
        name: "Pencairan Dana", 
        route: "/bendahara/pencairan",
        icon: "💸", // Tambahin icon biar cakep
        roles: ["bendahara", "admin"],
        tables: [
          { name: "List Pencairan", route: "/bendahara/pencairan" }
        ]
      }
    ]
  },  
  { 
    name: "Inquiry", 
    icon: "🔍", 
    route: "/inquiry", 
    roles: ["admin", "kepala", "bendahara", "marketing"], // Semua role biasanya boleh liat tracking
    children: [
      {
        name: "Global Tracking",
        route: "/inquiry/list",
        icon: "🌐",
        roles: ["admin", "kepala", "bendahara", "marketing"],
        tables: [{ name: "Tracking Berkas", route: "/inquiry/list" }]
      }
    ]
  },
  { name: "Settings", route: "/settings", icon: "⚙️", roles: ["admin"] }
];

export default menuData;
