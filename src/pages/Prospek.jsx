export default function Prospek() {
  return (
    <div className="prospek-page">
      {/* Header */}
      <header className="prospek-header">
        <h1>Daftar Prospek</h1>
        <p className="subtext">Kelola data prospek koperasi dengan mudah</p>
      </header>

      {/* Filter Section */}
      <section className="prospek-filters">
        <div className="filter-row">
          <label>Status:</label>
          <select>
            <option value="all">Semua</option>
            <option value="pending">Pending</option>
            <option value="approved">Disetujui</option>
            <option value="rejected">Ditolak</option>
          </select>

          <label>Cabang:</label>
          <select>
            <option value="all">Semua</option>
            <option value="jakarta">Jakarta</option>
            <option value="bandung">Bandung</option>
            <option value="surabaya">Surabaya</option>
          </select>

          <button className="filter-btn">Filter</button>
        </div>
      </section>

      {/* Tabel Prospek */}
      <section className="prospek-table">
        <table>
          <thead>
            <tr>
              <th>Nama</th>
              <th>No HP</th>
              <th>Pekerjaan</th>
              <th>Tanggal Survey</th>
              <th>Cabang</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Andi</td>
              <td>08123456789</td>
              <td>Karyawan</td>
              <td>21 Jan 2026</td>
              <td>Jakarta</td>
              <td>Pending</td>
            </tr>
            <tr>
              <td>Budi</td>
              <td>08987654321</td>
              <td>Wiraswasta</td>
              <td>20 Jan 2026</td>
              <td>Bandung</td>
              <td>Disetujui</td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  );
}
