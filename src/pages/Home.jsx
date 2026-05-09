export default function Home() {
  return (
    <div className="home-page">
      {/* Header */}
      <section className="dashboard-header">
        <h1>ERP Dashboard</h1>
        <p className="welcome-text">Selamat datang di sistem koperasi digital</p>
      </section>

      {/* Statistik Ringkas */}
      <section className="dashboard-stats">
        <div className="stat-card">
          <h3>120 Anggota Aktif</h3>
          <p className="stat-subtext">Update terakhir: 22 Jan 2026</p>
        </div>
        <div className="stat-card highlight">
          <h3>45 Transaksi Hari Ini</h3>
          <p className="stat-subtext">Nilai total Rp 250 juta</p>
        </div>
      </section>

      {/* Grafik Aktivitas */}
      <section className="dashboard-chart">
        <h2>Sales Productivity</h2>
        <div className="chart-box">
          <h4>Grafik Aktivitas Bulanan</h4>
          <div className="chart-placeholder">[Chart Placeholder]</div>
        </div>
      </section>

      {/* Tabel Transaksi */}
      <section className="dashboard-table">
        <h2>Transaksi Terbaru</h2>
        <table className="transaction-table">
          <thead>
            <tr>
              <th>Nama</th>
              <th>Jenis</th>
              <th>Tanggal</th>
              <th>Jumlah</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Andi</td>
              <td>Simpanan</td>
              <td>21 Jan 2026</td>
              <td>Rp 1.000.000</td>
            </tr>
            <tr>
              <td>Budi</td>
              <td>Pinjaman</td>
              <td>20 Jan 2026</td>
              <td>Rp 5.000.000</td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  );
}
