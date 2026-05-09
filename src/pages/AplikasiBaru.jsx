export default function AplikasiBaru() {
  return (
    <div>
      <h1>Account Acquisition / Aplikasi Baru</h1>
      <p>Formulir pendaftaran anggota baru dan dokumen pendukung</p>

      <div className="flex-row">
        <div className="card-info green">
          <h2>15 Aplikasi Baru</h2>
          <p>Menunggu verifikasi</p>
        </div>
        <div className="card-info red">
          <h2>3 Ditolak</h2>
          <p>Dokumen tidak lengkap</p>
        </div>
      </div>

      <div className="form-box">
        <h3>Formulir Anggota Baru</h3>
        <label>Nama Lengkap</label>
        <input type="text" placeholder="Masukkan nama..." />
        <label>Email</label>
        <input type="email" placeholder="Masukkan email..." />
        <label>No. HP</label>
        <input type="text" placeholder="Masukkan nomor HP..." />
        <button>Submit Aplikasi</button>
      </div>

      <div>
        <h3>Dokumen Pendukung</h3>
        <table className="table-docs">
          <thead>
            <tr>
              <th>Nama Dokumen</th>
              <th>Status</th>
              <th>Tanggal Upload</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>KTP</td>
              <td>Lengkap</td>
              <td>21 Jan 2026</td>
              <td><button>Lihat</button></td>
            </tr>
            <tr>
              <td>Slip Gaji</td>
              <td>Menunggu</td>
              <td>-</td>
              <td><button>Upload</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
