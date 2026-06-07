import React from 'react';

export default function PRDViewer() {
  return (
    <div className="space-y-8 text-sm leading-relaxed text-slate-700">
      {/* Intro */}
      <div className="border-b border-slate-100 pb-5">
        <span className="bg-teal-50 text-teal-800 text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider">
          Dokumen Kebutuhan Produk (PRD)
        </span>
        <h2 className="text-2xl font-bold text-slate-900 mt-2 tracking-tight">Sistem Informasi Human Resource Management (HRM)</h2>
        <p className="text-slate-500 mt-1">Platform internal berbasis Google Sheets & Google Apps Script untuk pengelolaan SDM terintegrasi.</p>
      </div>

      {/* Target User & Persona */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-5 border border-slate-100 rounded-2xl bg-slate-50/50">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg">👥</span>
            <h3 className="font-bold text-slate-800 text-sm">Role 1: Karyawan (User)</h3>
          </div>
          <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-600">
            <li>Melakukan absensi harian (Clock In & Clock Out) secara mandiri.</li>
            <li>Mengajukan permohonan Cuti secara tertulis dengan pencantuman tanggal dan alasan.</li>
            <li>Melihat histori status cuti (Pending, Approved, Rejected).</li>
            <li>Menerima dan meninjau Slip Gaji bulanan yang dicairkan oleh HR Admin.</li>
          </ul>
        </div>

        <div className="p-5 border border-slate-100 rounded-2xl bg-teal-50/20">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg">⚖️</span>
            <h3 className="font-bold text-slate-800 text-sm">Role 2: HR Admin</h3>
          </div>
          <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-600">
            <li>Mengelola database seluruh karyawan (Tambah, Edit, Hapus).</li>
            <li>Mengatur peraturan jadwal kerja harian & skema tarif sanksi keterlambatan harian.</li>
            <li>Memproses approval pengajuan cuti secara real-time.</li>
            <li>Melakukan sirkulasi kalkulasi dan menerbitkan slip gaji karyawan secara perorangan bulanan.</li>
            <li>Menganalisis dashboard laporan akumulasi kehadiran, statistik cuti, dan pengeluaran gaji.</li>
          </ul>
        </div>
      </div>

      {/* Database Schema Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-850 tracking-tight flex items-center gap-2">
          <span>📊</span> Spesifikasi Skema Spreadsheet Database (5 Tables)
        </h3>
        <p className="text-xs text-slate-500">Spreadsheet Google Sheets bertindak sebagai RDBMS dengan memisahkan sheet menjadi tabel-tabel berikut:</p>

        <div className="space-y-4">
          <div className="border border-slate-100 rounded-xl overflow-hidden bg-white shadow-xs">
            <div className="bg-slate-100 px-4 py-2 font-mono text-xs font-bold text-slate-700 flex justify-between">
              <span>TABEL 1: KARYAWAN (Menyimpan profil karyawan & komponen gaji default)</span>
              <span className="text-teal-600">Sheet: KARYAWAN</span>
            </div>
            <div className="p-4 text-xs font-mono text-slate-500 space-y-1">
              <p><strong className="text-slate-800">Kolom Kerja:</strong> ID | Nama | Email | Jabatan | Gaji Pokok | Tunjangan Jabatan | Uang Transport | Uang Makan | Role</p>
              <div className="border-t border-dashed my-2"></div>
              <p className="text-[11px] font-sans"><strong>Keterangan:</strong> Email digunakan sebagai pengenal otentikasi login. Gaji pokok, tunjangan, transport, dan uang makan didefinisikan secara unik per karyawan yang nantinya menjadi referensi wajib modul payroll.</p>
            </div>
          </div>

          <div className="border border-slate-100 rounded-xl overflow-hidden bg-white shadow-xs">
            <div className="bg-slate-100 px-4 py-2 font-mono text-xs font-bold text-slate-700 flex justify-between">
              <span>TABEL 2: JADWAL (Konfigurasi shift kerja & toleransi dispensasi keterlambatan)</span>
              <span className="text-teal-600">Sheet: JADWAL</span>
            </div>
            <div className="p-4 text-xs font-mono text-slate-500 space-y-1">
              <p><strong className="text-slate-800">Kolom Kerja:</strong> Hari | Is Libur | Jam Masuk | Jam Pulang | Toleransi (Menit) | Potongan Per Menit</p>
              <div className="border-t border-dashed my-2"></div>
              <p className="text-[11px] font-sans"><strong>Keterangan:</strong> Berisi 7 baris representasi dari Senin sampai Minggu. Hari libur (seperti Sabtu-Minggu) dilewatkan dari perhitungan absensi. Toleransi menetapkan rentang waktu toleransi (misalnya 15 menit dari jam masuk) di mana sanksi finansial belum diberlakukan.</p>
            </div>
          </div>

          <div className="border border-slate-100 rounded-xl overflow-hidden bg-white shadow-xs">
            <div className="bg-slate-100 px-4 py-2 font-mono text-xs font-bold text-slate-700 flex justify-between">
              <span>TABEL 3: ABSENSI (Menyimpan data jam kehadiran harian karyawan)</span>
              <span className="text-teal-600">Sheet: ABSENSI</span>
            </div>
            <div className="p-4 text-xs font-mono text-slate-500 space-y-1">
              <p><strong className="text-slate-800">Kolom Kerja:</strong> ID | Karyawan ID | Nama | Tanggal | Jam Masuk | Jam Pulang | Status | Terlambat (Menit) | Potongan Terlambat</p>
              <div className="border-t border-dashed my-2"></div>
              <p className="text-[11px] font-sans"><strong>Keterangan:</strong> Sistem memvalidasi agar satu karyawan hanya memiliki 1 baris per tanggal kerja. Jika Jam Masuk melebihi Jam Masuk Jadwal + Toleransi, maka status berubah menjadi "Terlambat". Potongan denda dihitung otomatis: <code className="bg-slate-100 px-1 py-0.5 rounded text-rose-600">Terlambat Menit x Denda per Menit</code>.</p>
            </div>
          </div>

          <div className="border border-slate-100 rounded-xl overflow-hidden bg-white shadow-xs">
            <div className="bg-slate-100 px-4 py-2 font-mono text-xs font-bold text-slate-700 flex justify-between">
              <span>TABEL 4: CUTI (Menyimpan pengajuan absen ijin karyawan)</span>
              <span className="text-teal-600">Sheet: CUTI</span>
            </div>
            <div className="p-4 text-xs font-mono text-slate-500 space-y-1">
              <p><strong className="text-slate-800">Kolom Kerja:</strong> Ref ID | Karyawan ID | Nama | Tanggal Mulai | Tanggal Selesai | Alasan | Status</p>
              <div className="border-t border-dashed my-2"></div>
              <p className="text-[11px] font-sans"><strong>Keterangan:</strong> Status awal pengajuan bernilai "Pending". Admin dapat merubah status menjadi "Approved" atau "Rejected". Jika disetujui, tanggal cuti tersebut secara otomatis dicatatkan di tabel ABSENSI dengan label "Cuti" agar karyawan tidak terhitung alpa.</p>
            </div>
          </div>

          <div className="border border-slate-100 rounded-xl overflow-hidden bg-white shadow-xs">
            <div className="bg-slate-100 px-4 py-2 font-mono text-xs font-bold text-slate-700 flex justify-between">
              <span>TABEL 5: PAYROLL (Menyimpan slip kompensasi bulanan terperinci)</span>
              <span className="text-teal-600">Sheet: PAYROLL</span>
            </div>
            <div className="p-4 text-xs font-mono text-slate-500 space-y-1">
              <p><strong className="text-slate-800">Kolom Kerja:</strong> Invoice ID | Karyawan ID | Nama | Bulan | Gaji Pokok | Tunjangan Jabatan | Uang Transport | Uang Makan | Uang Lembur | Bonus | Potongan Terlambat | Total Gaji | Tanggal Pembuatan</p>
              <div className="border-t border-dashed my-2"></div>
              <p className="text-[11px] font-sans"><strong>Keterangan:</strong> Mencakup 7 komponen keuangan krusial: 4 pendapatan tetap karyawan, 2 pendapatan opsional dinamis (Lembur, Bonus), dan 1 potongan sanksi (akumulasi denda telat di bulan itu). Total merupakan hasil penjumlahan pendapatan dikurangi seluruh akumulasi potongan terlambat.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Module Requirements Details */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-850 tracking-tight flex items-center gap-2">
          <span>📋</span> Persyaratan Fungsional Modul & Alur Bisnis
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs bg-slate-50/30 p-6 rounded-2xl border border-slate-100">
          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 text-sm">🕰️ Modul Absensi Harian</h4>
            <p className="text-slate-600 block leading-relaxed">
              Karyawan login menggunakan email yang terdaftar. Fitur mutlak membatasi karyawan agar hanya bisa melangsungkan satu siklus per hari. Ketika karyawan menekan tombol <strong>Clock In</strong>, baris baru terisi di sheet, mengunci jam masuk. Tatkala jam pulang tercapai, menekan tombol <strong>Clock Out</strong> merubah baris bersangkutan untuk mengunci jam keluar.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 text-sm">📅 Modul Manajemen Cuti</h4>
            <p className="text-slate-600 block leading-relaxed">
              Pengajuan ijin ijin dirancang sederhana agar memitigasi kesalahan tanggal. Karyawan memilih interval tanggal masuk libur beserta penjelasan logis. Permohonan langsung tersalurkan ke dasbor antrean persetujuan HR Admin. Otorisasi status "Approved" otomatis memicu penyisipan log status "Cuti" harian pada sheet ABSENSI agar aman dari denda alpa saat kalkulasi slip.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 text-sm">💸 Modul Sirkulasi Gaji (7 Komponen)</h4>
            <p className="text-slate-600 block leading-relaxed">
              Perhitungan penggajian diotomasi penuh oleh Apps Script untuk melacak rekam sanksi telat. Admin hanya perlu menginput uang bonus atau lembur tambahan apabila ada.
              Adapun kalkulator penggajian dipaksa mematuhi formula matematika: <br />
              <code className="bg-slate-100 text-teal-800 px-1 py-0.5 rounded font-mono font-bold block my-1">
                Total Gaji = (Gaji Pokok + Tunjangan + Transport + Makan + Lembur + Bonus) - Potongan Terlambat
              </code>
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-slate-800 text-sm">📊 Analisis Laporan Kehadiran, Gaji & Cuti</h4>
            <p className="text-slate-600 block leading-relaxed">
              Analisis ini memvisualisasikan data transaksional menjadi grafik ringkasan metrik efisiensi dan rekapitulasi data. Menyajikan grafik/tabel rekap log absensi detail, mutasi pembiayaan anggaran gaji kumulatif bulanan, dan histori rekap rekam cuti seluruh karyawan.
            </p>
          </div>
        </div>
      </div>

      {/* GAS Architectural Note */}
      <div className="p-5 border border-amber-200/50 bg-amber-50/30 rounded-2xl">
        <h4 className="font-semibold text-slate-800 flex items-center gap-1.5 text-xs mb-2">
          <span>💡</span> Arsitektur Komunikasi Google Apps Script
        </h4>
        <p className="text-xs text-slate-600 leading-relaxed block">
          Aplikasi di-deploy sebagai <strong>Aplikasi Web</strong> dengan mengeksekusi fungsi standar Google Apps Script <code className="bg-amber-100 px-1 py-0.5 rounded text-amber-900 font-mono">doGet()</code> yang me-render <code className="bg-amber-100 px-1 py-0.5 rounded text-amber-900 font-mono">Index.html</code>. 
          Semua manipulasi database spreadsheet dijalankan secara asinkron dari sisi klien menggunakan jembatan <code className="bg-amber-100 px-1 py-0.5 rounded text-amber-900 font-mono">google.script.run</code>. Ini mengeliminasi proses memuat ulang halaman (reload) dan menghasilkan interaksi antarmuka yang ultra-responsif, ramah pengguna, dan menyerupai performa Single Page Application (SPA) moderen.
        </p>
      </div>
    </div>
  );
}
