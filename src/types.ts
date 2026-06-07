export interface Karyawan {
  id: string;
  nama: string;
  email: string;
  jabatan: string;
  gajiPokok: number;
  tunjanganJabatan: number;
  uangTransport: number;
  uangMakan: number;
  role: 'Admin' | 'User';
}

export interface JadwalKerja {
  hari: string; // e.g. "Senin", "Selasa",...
  isLibur: boolean;
  jamMasuk: string; // "HH:MM" e.g. "08:00"
  jamPulang: string; // "HH:MM" e.g. "17:00"
  toleransiMenit: number; // e.g. 15 menit
  potonganPerMenit: number; // Rp potongan per menit lambat
}

export interface Absensi {
  id: string;
  karyawanId: string;
  nama: string;
  tanggal: string; // "YYYY-MM-DD"
  jamMasuk: string; // "HH:MM:SS" or "-"
  jamPulang: string; // "HH:MM:SS" or "-"
  status: 'Tepat Waktu' | 'Terlambat' | 'Alpa' | 'Cuti';
  terlambatMenit: number;
  potonganTerlambat: number;
}

export interface Cuti {
  id: string;
  karyawanId: string;
  nama: string;
  tanggalMulai: string; // "YYYY-MM-DD"
  tanggalSelesai: string; // "YYYY-MM-DD"
  alasan: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface Payroll {
  id: string;
  karyawanId: string;
  nama: string;
  bulan: string; // "YYYY-MM"
  gajiPokok: number;
  tunjanganJabatan: number;
  uangTransport: number;
  uangMakan: number;
  uangLembur: number;
  bonus: number;
  potonganTerlambat: number;
  totalGaji: number;
  tanggalPembuatan: string;
}

// Full State for our simulator
export interface GASHRMDatabase {
  karyawan: Karyawan[];
  jadwal: JadwalKerja[];
  absensi: Absensi[];
  cuti: Cuti[];
  payroll: Payroll[];
}
