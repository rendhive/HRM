import React, { useState } from 'react';
import { GASHRMDatabase, Karyawan, JadwalKerja, Absensi, Cuti, Payroll } from '../types';
import { Database, RefreshCw, FileSpreadsheet, PlusCircle } from 'lucide-react';

interface SheetsGridProps {
  database: GASHRMDatabase;
  onReset: () => void;
}

export default function SheetsGrid({ database, onReset }: SheetsGridProps) {
  const [activeSheet, setActiveSheet] = useState<'KARYAWAN' | 'JADWAL' | 'ABSENSI' | 'CUTI' | 'PAYROLL'>('KARYAWAN');

  const formatRupiah = (val: number) => {
    return 'Rp ' + val.toLocaleString('id-ID');
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <span className="bg-emerald-50 text-emerald-800 text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider inline-flex items-center gap-1">
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" /> Database Spreadsheet Simulator
          </span>
          <h2 className="text-xl font-bold text-slate-900 mt-1.5 tracking-tight font-sans">Simulasi Spreadsheet Realtime</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Berikut merupakan gambaran aktual baris sel Google Spreadsheet Anda yang diperbarui otomatis oleh sistem.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onReset}
            className="bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 text-xs font-semibold px-3 py-2 rounded-xl transition flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset Database Seed
          </button>
        </div>
      </div>

      {/* Spreadsheet Main container */}
      <div className="border border-emerald-200 rounded-2xl overflow-hidden bg-slate-50 shadow-xs flex flex-col min-h-[450px]">
        
        {/* Spreadsheet Shell Header bar */}
        <div className="bg-emerald-700 text-white px-4 py-3 flex items-center gap-2 select-none border-b border-emerald-800">
          <div className="w-6 h-6 rounded bg-white flex items-center justify-center font-bold text-emerald-800 text-xs">
            田
          </div>
          <div className="text-xs font-semibold">
            Database_HRM_Karyawan.xlsx (Google Sheets Live Sandbox)
          </div>
        </div>

        {/* The Grid Workspace */}
        <div className="flex-1 overflow-x-auto bg-white p-3">
          <table className="w-full text-xs text-left border-collapse border border-slate-200">
            {/* Sheet-specific Columns and rows */}
            {activeSheet === 'KARYAWAN' && (
              <>
                <thead className="bg-slate-100 text-slate-700 font-bold">
                  <tr>
                    <th className="border border-slate-200 px-3 py-2 w-8 text-center bg-slate-200 text-slate-500"> </th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono">ID</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono">Nama</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono">Email</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono">Jabatan</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono text-right">Gaji Pokok</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono text-right">Tunjangan Jabatan</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono text-right">Uang Transport</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono text-right">Uang Makan</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono text-center">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y font-mono text-[11px] text-slate-600 bg-white">
                  {database.karyawan.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="border border-slate-200 text-center bg-slate-55 bg-slate-100 text-slate-400 text-[10px] py-1">{idx + 2}</td>
                      <td className="border border-slate-200 px-3 py-1.5 font-bold text-slate-800">{item.id}</td>
                      <td className="border border-slate-200 px-3 py-1.5 font-sans font-bold text-teal-850">{item.nama}</td>
                      <td className="border border-slate-200 px-3 py-1.5 font-sans text-slate-600">{item.email}</td>
                      <td className="border border-slate-200 px-3 py-1.5 font-sans">{item.jabatan}</td>
                      <td className="border border-slate-200 px-3 py-1.5 text-right font-medium text-emerald-800">{formatRupiah(item.gajiPokok)}</td>
                      <td className="border border-slate-200 px-3 py-1.5 text-right text-emerald-800">{formatRupiah(item.tunjanganJabatan)}</td>
                      <td className="border border-slate-200 px-3 py-1.5 text-right text-emerald-800">{formatRupiah(item.uangTransport)}</td>
                      <td className="border border-slate-200 px-3 py-1.5 text-right text-emerald-800">{formatRupiah(item.uangMakan)}</td>
                      <td className="border border-slate-200 px-3 py-1.5 text-center font-bold text-rose-700">{item.role}</td>
                    </tr>
                  ))}
                </tbody>
              </>
            )}

            {activeSheet === 'JADWAL' && (
              <>
                <thead className="bg-slate-100 text-slate-700 font-bold">
                  <tr>
                    <th className="border border-slate-200 px-3 py-2 w-8 text-center bg-slate-200 text-slate-500"> </th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono">Hari Kerja</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono text-center">Is Libur</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono text-center">Jam Masuk</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono text-center">Jam Pulang</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono text-center">Toleransi (Menit)</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono text-right">Potongan / Menit</th>
                  </tr>
                </thead>
                <tbody className="divide-y font-mono text-[11px] text-slate-600 bg-white">
                  {database.jadwal.map((item, idx) => (
                    <tr key={item.hari} className="hover:bg-slate-50">
                      <td className="border border-slate-200 text-center bg-slate-100 text-slate-400 text-[10px] py-1">{idx + 2}</td>
                      <td className="border border-slate-200 px-3 py-2 font-sans font-bold text-slate-800">{item.hari}</td>
                      <td className="border border-slate-200 px-3 py-2 text-center text-slate-500 font-bold">
                        <span className={`px-2 py-0.5 rounded text-[10px] ${item.isLibur ? 'bg-amber-100 text-amber-900 border border-amber-200' : 'bg-emerald-100 text-emerald-900 border border-emerald-200'}`}>
                          {item.isLibur ? 'YA' : 'TIDAK'}
                        </span>
                      </td>
                      <td className="border border-slate-200 px-3 py-2 text-center font-bold text-teal-800">{item.jamMasuk}</td>
                      <td className="border border-slate-200 px-3 py-2 text-center text-teal-800">{item.jamPulang}</td>
                      <td className="border border-slate-200 px-3 py-2 text-center font-bold text-slate-700">{item.toleransiMenit} mnt</td>
                      <td className="border border-slate-200 px-3 py-2 text-right font-medium text-rose-700">{formatRupiah(item.potonganPerMenit)}</td>
                    </tr>
                  ))}
                </tbody>
              </>
            )}

            {activeSheet === 'ABSENSI' && (
              <>
                <thead className="bg-slate-100 text-slate-700 font-bold">
                  <tr>
                    <th className="border border-slate-200 px-3 py-2 w-8 text-center bg-slate-200 text-slate-500"> </th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono">ID</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono">Karyawan ID</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono">Nama</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono text-center">Tanggal</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono text-center">Jam Masuk</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono text-center">Jam Pulang</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono text-center">Status</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono text-center">Terlambat (Mnt)</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono text-right">Potongan Terlambat</th>
                  </tr>
                </thead>
                <tbody className="divide-y font-mono text-[11px] text-slate-600 bg-white">
                  {database.absensi.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="text-center p-8 text-slate-400 font-sans italic">
                        Belum ada riwayat absensi harian yang tercatat di spreadsheet absensi.
                      </td>
                    </tr>
                  ) : (
                    database.absensi.map((item, idx) => (
                      <tr key={item.id} className="hover:bg-slate-50">
                        <td className="border border-slate-200 text-center bg-slate-100 text-slate-400 text-[10px] py-1">{idx + 2}</td>
                        <td className="border border-slate-200 px-3 py-1.5 font-bold text-slate-850">{item.id}</td>
                        <td className="border border-slate-200 px-3 py-1.5 text-slate-500 font-bold">{item.karyawanId}</td>
                        <td className="border border-slate-200 px-3 py-1.5 font-sans font-bold text-slate-700">{item.nama}</td>
                        <td className="border border-slate-200 px-3 py-1.5 text-center font-bold text-teal-800">{item.tanggal}</td>
                        <td className="border border-slate-200 px-3 py-1.5 text-center font-bold text-emerald-800">{item.jamMasuk}</td>
                        <td className="border border-slate-200 px-3 py-1.5 text-center text-amber-800">{item.jamPulang}</td>
                        <td className="border border-slate-200 px-3 py-1.5 text-center">
                          <span className={`px-2 py-0.5 rounded text-[10px] ${
                            item.status === 'Tepat Waktu' ? 'bg-emerald-100 text-emerald-850 font-bold' :
                            item.status === 'Cuti' ? 'bg-violet-100 text-violet-850 font-bold' :
                            'bg-rose-100 text-rose-850 font-bold'
                          }`}>
                            {item.status}
                          </span>
                        </td>
                        <td className="border border-slate-200 px-3 py-1.5 text-center font-semibold text-rose-700">{item.terlambatMenit} mnt</td>
                        <td className="border border-slate-200 px-3 py-1.5 text-right font-bold text-rose-700">{formatRupiah(item.potonganTerlambat)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </>
            )}

            {activeSheet === 'CUTI' && (
              <>
                <thead className="bg-slate-100 text-slate-700 font-bold">
                  <tr>
                    <th className="border border-slate-200 px-3 py-2 w-8 text-center bg-slate-200 text-slate-500"> </th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono">Ref ID</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono">Karyawan ID</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono">Nama</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono text-center">Tanggal Mulai</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono text-center">Tanggal Selesai</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono">Alasan Cuti</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono text-center">Status Approval</th>
                  </tr>
                </thead>
                <tbody className="divide-y font-mono text-[11px] text-slate-600 bg-white">
                  {database.cuti.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center p-8 text-slate-400 font-sans italic">
                        Belum ada dokumen permohonan cuti yang didaftarkan di sheet cuti.
                      </td>
                    </tr>
                  ) : (
                    database.cuti.map((item, idx) => (
                      <tr key={item.id} className="hover:bg-slate-50">
                        <td className="border border-slate-200 text-center bg-slate-100 text-slate-400 text-[10px] py-1">{idx + 2}</td>
                        <td className="border border-slate-200 px-3 py-1.5 font-bold text-slate-800">{item.id}</td>
                        <td className="border border-slate-200 px-3 py-1.5 text-slate-500 font-semibold">{item.karyawanId}</td>
                        <td className="border border-slate-200 px-3 py-1.5 font-sans font-bold text-slate-700">{item.nama}</td>
                        <td className="border border-slate-200 px-3 py-1.5 text-center text-teal-850 font-bold">{item.tanggalMulai}</td>
                        <td className="border border-slate-200 px-3 py-1.5 text-center text-teal-850 font-bold">{item.tanggalSelesai}</td>
                        <td className="border border-slate-200 px-3 py-1.5 font-sans text-slate-500 leading-relaxed max-w-[200px] truncate" title={item.alasan}>{item.alasan}</td>
                        <td className="border border-slate-200 px-3 py-1.5 text-center font-bold">
                          <span className={`px-2 py-0.5 rounded text-[10px] ${
                            item.status === 'Approved' ? 'bg-emerald-100 text-emerald-900 border border-emerald-200' :
                            item.status === 'Rejected' ? 'bg-rose-100 text-rose-900 border border-rose-200' :
                            'bg-amber-100 text-amber-900 border border-amber-200'
                          }`}>
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </>
            )}

            {activeSheet === 'PAYROLL' && (
              <>
                <thead className="bg-slate-100 text-slate-700 font-bold">
                  <tr>
                    <th className="border border-slate-200 px-3 py-2 w-8 text-center bg-slate-200 text-slate-500"> </th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono">Invoice ID</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono">Karyawan ID</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono">Nama</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono text-center">Bulan</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono text-right">Pokok</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono text-right">Tunjangan</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono text-right">Transport</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono text-right">Makan</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono text-right">Lembur</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono text-right">Bonus</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono text-right">Pot. Late</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono text-right">Total Netto Gaji</th>
                    <th className="border border-slate-200 px-3 py-2 text-slate-800 uppercase tracking-wider font-mono text-center">Tgl Terbit</th>
                  </tr>
                </thead>
                <tbody className="divide-y font-mono text-[11px] text-slate-600 bg-white">
                  {database.payroll.length === 0 ? (
                    <tr>
                      <td colSpan={14} className="text-center p-8 text-slate-400 font-sans italic">
                        Belum ada slip gaji bulanan yang di-post di sheet payroll.
                      </td>
                    </tr>
                  ) : (
                    database.payroll.map((item, idx) => (
                      <tr key={item.id} className="hover:bg-slate-50">
                        <td className="border border-slate-200 text-center bg-slate-100 text-slate-400 text-[10px] py-1">{idx + 2}</td>
                        <td className="border border-slate-200 px-2 py-1.5 font-bold text-slate-800 text-[10px]">{item.id}</td>
                        <td className="border border-slate-200 px-2 py-1.5 text-slate-500 text-[10px] font-bold">{item.karyawanId}</td>
                        <td className="border border-slate-200 px-2 py-1.5 font-sans font-bold text-slate-700">{item.nama}</td>
                        <td className="border border-slate-200 px-2 py-1.5 text-center font-bold text-teal-800">{item.bulan}</td>
                        <td className="border border-slate-200 px-2 py-1.5 text-right font-medium text-slate-700">{formatRupiah(item.gajiPokok)}</td>
                        <td className="border border-slate-200 px-2 py-1.5 text-right text-emerald-800">{formatRupiah(item.tunjanganJabatan)}</td>
                        <td className="border border-slate-200 px-2 py-1.5 text-right text-emerald-800">{formatRupiah(item.uangTransport)}</td>
                        <td className="border border-slate-200 px-2 py-1.5 text-right text-emerald-800">{formatRupiah(item.uangMakan)}</td>
                        <td className="border border-slate-200 px-2 py-1.5 text-right font-semibold text-emerald-700">{formatRupiah(item.uangLembur)}</td>
                        <td className="border border-slate-200 px-2 py-1.5 text-right font-semibold text-emerald-700">{formatRupiah(item.bonus)}</td>
                        <td className="border border-slate-200 px-2 py-1.5 text-right font-bold text-rose-600">{formatRupiah(item.potonganTerlambat)}</td>
                        <td className="border border-slate-200 px-2 py-1.5 text-right font-bold text-teal-700 font-mono bg-teal-50/20">{formatRupiah(item.totalGaji)}</td>
                        <td className="border border-slate-200 px-2 py-1.5 text-center text-slate-450">{item.tanggalPembuatan}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </>
            )}
          </table>
        </div>

        {/* Tab Selection footer of Google Sheets */}
        <div className="bg-slate-100 border-t border-slate-200 px-4 py-2 flex flex-wrap gap-1.5 text-[11px] font-semibold text-slate-600 select-none">
          <div className="flex items-center gap-2 border-r pr-3 mr-1 text-slate-400">
            <span>🔍 Sheet Tabs:</span>
          </div>
          
          <button
            onClick={() => setActiveSheet('KARYAWAN')}
            className={`px-3 py-1.5 rounded transition ${
              activeSheet === 'KARYAWAN'
                ? 'bg-emerald-700 text-white shadow-xs font-bold'
                : 'bg-white hover:bg-slate-50 text-slate-600 border border-slate-200'
            }`}
          >
            📊 KARYAWAN ({database.karyawan.length})
          </button>

          <button
            onClick={() => setActiveSheet('JADWAL')}
            className={`px-3 py-1.5 rounded transition ${
              activeSheet === 'JADWAL'
                ? 'bg-emerald-700 text-white shadow-xs font-bold'
                : 'bg-white hover:bg-slate-50 text-slate-600 border border-slate-200'
            }`}
          >
            ⚙️ JADWAL ({database.jadwal.length})
          </button>

          <button
            onClick={() => setActiveSheet('ABSENSI')}
            className={`px-3 py-1.5 rounded transition ${
              activeSheet === 'ABSENSI'
                ? 'bg-emerald-700 text-white shadow-xs font-bold'
                : 'bg-white hover:bg-slate-50 text-slate-600 border border-slate-200'
            }`}
          >
            🕒 ABSENSI ({database.absensi.length})
          </button>

          <button
            onClick={() => setActiveSheet('CUTI')}
            className={`px-3 py-1.5 rounded transition ${
              activeSheet === 'CUTI'
                ? 'bg-emerald-700 text-white shadow-xs font-bold'
                : 'bg-white hover:bg-slate-50 text-slate-600 border border-slate-200'
            }`}
          >
            📄 CUTI ({database.cuti.length})
          </button>

          <button
            onClick={() => setActiveSheet('PAYROLL')}
            className={`px-3 py-1.5 rounded transition ${
              activeSheet === 'PAYROLL'
                ? 'bg-emerald-700 text-white shadow-xs font-bold'
                : 'bg-white hover:bg-slate-50 text-slate-600 border border-slate-200'
            }`}
          >
            💸 PAYROLL ({database.payroll.length})
          </button>
        </div>
      </div>
    </div>
  );
}
