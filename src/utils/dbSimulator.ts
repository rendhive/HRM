import { Karyawan, JadwalKerja, Absensi, Cuti, Payroll, GASHRMDatabase } from '../types';

// Helper to generate IDs
const generateId = (prefix: string) => `${prefix}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

// Day Name Indonesian Helper
export const getDayName = (date: Date): string => {
  const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  return days[date.getDay()];
};

// Seed default values
export const SEED_DATA: GASHRMDatabase = {
  karyawan: [
    {
      id: 'EMP-001',
      nama: 'Budi Santoso',
      email: 'admin@gashrm.com',
      jabatan: 'HR Admin',
      gajiPokok: 8500000,
      tunjanganJabatan: 1500000,
      uangTransport: 500000,
      uangMakan: 600000,
      role: 'Admin'
    },
    {
      id: 'EMP-002',
      nama: 'Siti Rahma',
      email: 'siti@gashrm.com',
      jabatan: 'Software Engineer',
      gajiPokok: 7500000,
      tunjanganJabatan: 1000000,
      uangTransport: 450000,
      uangMakan: 650000,
      role: 'User'
    },
    {
      id: 'EMP-003',
      nama: 'Rian Wijaya',
      email: 'rian@gashrm.com',
      jabatan: 'UI Designer',
      gajiPokok: 6500000,
      tunjanganJabatan: 800000,
      uangTransport: 450000,
      uangMakan: 650000,
      role: 'User'
    }
  ],
  jadwal: [
    { hari: 'Senin', isLibur: false, jamMasuk: '08:00', jamPulang: '17:00', toleransiMenit: 15, potonganPerMenit: 5000 },
    { hari: 'Selasa', isLibur: false, jamMasuk: '08:00', jamPulang: '17:00', toleransiMenit: 15, potonganPerMenit: 5000 },
    { hari: 'Rabu', isLibur: false, jamMasuk: '08:00', jamPulang: '17:00', toleransiMenit: 15, potonganPerMenit: 5000 },
    { hari: 'Kamis', isLibur: false, jamMasuk: '08:00', jamPulang: '17:00', toleransiMenit: 15, potonganPerMenit: 5000 },
    { hari: 'Jumat', isLibur: false, jamMasuk: '08:00', jamPulang: '16:30', toleransiMenit: 15, potonganPerMenit: 5000 },
    { hari: 'Sabtu', isLibur: true, jamMasuk: '08:00', jamPulang: '12:00', toleransiMenit: 15, potonganPerMenit: 5000 },
    { hari: 'Minggu', isLibur: true, jamMasuk: '08:00', jamPulang: '12:00', toleransiMenit: 15, potonganPerMenit: 5000 }
  ],
  absensi: [
    {
      id: 'ATT-001',
      karyawanId: 'EMP-002',
      nama: 'Siti Rahma',
      tanggal: '2026-06-05',
      jamMasuk: '07:55:00',
      jamPulang: '17:02:00',
      status: 'Tepat Waktu',
      terlambatMenit: 0,
      potonganTerlambat: 0
    },
    {
      id: 'ATT-002',
      karyawanId: 'EMP-003',
      nama: 'Rian Wijaya',
      tanggal: '2026-06-05',
      jamMasuk: '08:23:00',
      jamPulang: '17:05:00',
      status: 'Terlambat',
      terlambatMenit: 23,
      potonganTerlambat: 115000
    },
    {
      id: 'ATT-003',
      karyawanId: 'EMP-002',
      nama: 'Siti Rahma',
      tanggal: '2026-06-04',
      jamMasuk: '08:05:00',
      jamPulang: '17:00:00',
      status: 'Tepat Waktu', // Toleransi 15 menit so 5 min is on-time!
      terlambatMenit: 0,
      potonganTerlambat: 0
    }
  ],
  cuti: [
    {
      id: 'LV-001',
      karyawanId: 'EMP-003',
      nama: 'Rian Wijaya',
      tanggalMulai: '2026-06-12',
      tanggalSelesai: '2026-06-15',
      alasan: 'Acara Keluarga Syukuran Resepsi Pernikahan Kakak',
      status: 'Pending'
    },
    {
      id: 'LV-002',
      karyawanId: 'EMP-002',
      nama: 'Siti Rahma',
      tanggalMulai: '2026-06-01',
      tanggalSelesai: '2026-06-02',
      alasan: 'Demam tinggi konsultasi dokter',
      status: 'Approved'
    }
  ],
  payroll: [
    {
      id: 'PAY-202605-EMP002',
      karyawanId: 'EMP-002',
      nama: 'Siti Rahma',
      bulan: '2026-05',
      gajiPokok: 7500000,
      tunjanganJabatan: 1000000,
      uangTransport: 450000,
      uangMakan: 650000,
      uangLembur: 300000,
      bonus: 500000,
      potonganTerlambat: 0,
      totalGaji: 10400000,
      tanggalPembuatan: '2026-05-31'
    }
  ]
};

const DB_KEY = 'gas_hrm_database';

export const getDB = (): GASHRMDatabase => {
  const raw = localStorage.getItem(DB_KEY);
  if (!raw) {
    localStorage.setItem(DB_KEY, JSON.stringify(SEED_DATA));
    return SEED_DATA;
  }
  try {
    return JSON.parse(raw);
  } catch (e) {
    return SEED_DATA;
  }
};

export const saveDB = (db: GASHRMDatabase) => {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
};

export const resetDB = (): GASHRMDatabase => {
  localStorage.setItem(DB_KEY, JSON.stringify(SEED_DATA));
  return SEED_DATA;
};

// Back-end simulations that mirror the exact Google Apps Script backend
export const api = {
  loginUser: (email: string) => {
    const db = getDB();
    const user = db.karyawan.find(k => k.email.toLowerCase() === email.trim().toLowerCase());
    if (user) {
      return { success: true, user };
    }
    return { success: false, message: 'Karyawan tidak terdaftar' };
  },

  getEmployees: () => {
    return getDB().karyawan;
  },

  processAddEmployee: (employee: Omit<Karyawan, 'id'>) => {
    const db = getDB();
    const lastIdNum = db.karyawan.reduce((max, k) => {
      const match = k.id.match(/\d+/);
      return match ? Math.max(max, parseInt(match[0])) : max;
    }, 0);
    const newId = `EMP-${String(lastIdNum + 1).padStart(3, '0')}`;
    
    const newKaryawan: Karyawan = {
      id: newId,
      ...employee
    };
    db.karyawan.push(newKaryawan);
    saveDB(db);
    return { success: true, id: newId };
  },

  processUpdateEmployee: (employee: Karyawan) => {
    const db = getDB();
    const idx = db.karyawan.findIndex(k => k.id === employee.id);
    if (idx !== -1) {
      db.karyawan[idx] = employee;
      saveDB(db);
      return { success: true };
    }
    return { success: false, message: 'Karyawan tidak ditemukan' };
  },

  processDeleteEmployee: (employeeId: string) => {
    const db = getDB();
    db.karyawan = db.karyawan.filter(k => k.id !== employeeId);
    saveDB(db);
    return { success: true };
  },

  getSchedules: () => {
    return getDB().jadwal;
  },

  updateSchedules: (schedules: JadwalKerja[]) => {
    const db = getDB();
    db.jadwal = schedules;
    saveDB(db);
    return { success: true };
  },

  getTodayAttendance: (employeeId: string, currentSimDateStr: string) => {
    const db = getDB();
    return db.absensi.find(a => a.karyawanId === employeeId && a.tanggal === currentSimDateStr) || null;
  },

  getLeaves: () => {
    return getDB().cuti;
  },

  submitLeave: (leave: { empId: string; start: string; end: string; alasan: string }) => {
    const db = getDB();
    const emp = db.karyawan.find(k => k.id === leave.empId);
    if (!emp) return { success: false, message: 'Karyawan tidak ditemukan' };

    const newLeave: Cuti = {
      id: generateId('LV'),
      karyawanId: leave.empId,
      nama: emp.nama,
      tanggalMulai: leave.start,
      tanggalSelesai: leave.end,
      alasan: leave.alasan,
      status: 'Pending'
    };

    db.cuti.push(newLeave);
    saveDB(db);
    return { success: true };
  },

  updateLeaveStatus: (leaveId: string, status: 'Approved' | 'Rejected') => {
    const db = getDB();
    const idx = db.cuti.findIndex(l => l.id === leaveId);
    if (idx !== -1) {
      db.cuti[idx].status = status;

      // Auto-insert absensi for each approved date range
      if (status === 'Approved') {
        const leave = db.cuti[idx];
        const start = new Date(leave.tanggalMulai);
        const end = new Date(leave.tanggalSelesai);
        
        const cursor = new Date(start);
        while (cursor <= end) {
          const dateStr = cursor.toISOString().split('T')[0];
          
          // Check if already has an attendance entry, prevent duplicates
          const exists = db.absensi.some(a => a.karyawanId === leave.karyawanId && a.tanggal === dateStr);
          if (!exists) {
            db.absensi.push({
              id: generateId('ATT_LV'),
              karyawanId: leave.karyawanId,
              nama: leave.nama,
              tanggal: dateStr,
              jamMasuk: '08:00:00',
              jamPulang: '17:00:00',
              status: 'Cuti',
              terlambatMenit: 0,
              potonganTerlambat: 0
            });
          }
          cursor.setDate(cursor.getDate() + 1);
        }
      }
      
      saveDB(db);
      return { success: true };
    }
    return { success: false, message: 'ID Cuti tidak ditemukan' };
  },

  doClockIn: (employeeId: string, simDate: Date) => {
    const db = getDB();
    const dateStr = simDate.toISOString().split('T')[0];
    const timeStr = simDate.toTimeString().split(' ')[0]; // "HH:MM:SS"

    const emp = db.karyawan.find(k => k.id === employeeId);
    if (!emp) return { success: false, message: 'Karyawan tidak ditemukan' };

    // Duplicate Check
    const existing = db.absensi.find(a => a.karyawanId === employeeId && a.tanggal === dateStr);
    if (existing) return { success: false, message: 'Karyawan sudah melakukan clock-in hari ini.' };

    const hariName = getDayName(simDate);
    const sched = db.jadwal.find(s => s.hari === hariName) || {
      isLibur: false, jamMasuk: '08:00', toleransiMenit: 15, potonganPerMenit: 5000
    };

    let status: 'Tepat Waktu' | 'Terlambat' = 'Tepat Waktu';
    let terlambatMenit = 0;
    let potongan = 0;

    if (sched.isLibur) {
      status = 'Tepat Waktu';
    } else {
      const [schedH, schedM] = sched.jamMasuk.split(':').map(Number);
      const targetTime = new Date(simDate);
      targetTime.setHours(schedH, schedM, 0, 0);

      if (simDate.getTime() > targetTime.getTime()) {
        const diffMs = simDate.getTime() - targetTime.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        
        if (diffMins > sched.toleransiMenit) {
          status = 'Terlambat';
          terlambatMenit = diffMins;
          potongan = diffMins * sched.potonganPerMenit;
        }
      }
    }

    const newAttendance: Absensi = {
      id: generateId('ATT'),
      karyawanId: employeeId,
      nama: emp.nama,
      tanggal: dateStr,
      jamMasuk: timeStr,
      jamPulang: '-',
      status,
      terlambatMenit,
      potonganTerlambat: potongan
    };

    db.absensi.push(newAttendance);
    saveDB(db);
    return { success: true, data: newAttendance };
  },

  doClockOut: (employeeId: string, simDate: Date) => {
    const db = getDB();
    const dateStr = simDate.toISOString().split('T')[0];
    const timeStr = simDate.toTimeString().split(' ')[0];

    const idx = db.absensi.findIndex(a => a.karyawanId === employeeId && a.tanggal === dateStr);
    if (idx === -1) {
      return { success: false, message: 'Tidak ditemukan data Clock-In untuk tanggal hari ini di database simulator.' };
    }

    if (db.absensi[idx].jamPulang !== '-') {
      return { success: false, message: 'Karyawan sudah melakukan clock-out untuk tanggal hari ini.' };
    }

    db.absensi[idx].jamPulang = timeStr;
    saveDB(db);
    return { success: true, data: db.absensi[idx] };
  },

  getPayrolls: () => {
    return getDB().payroll;
  },

  processAddPayroll: (payload: { karyawanId: string; bulan: string; uangLembur: number; bonus: number }) => {
    const db = getDB();
    const emp = db.karyawan.find(k => k.id === payload.karyawanId);
    if (!emp) return { success: false, message: 'Karyawan tidak ditemukan' };

    // Calculate sum of late deductions from Absensi in that month
    const listAbsen = db.absensi.filter(a => a.karyawanId === payload.karyawanId && a.tanggal.startsWith(payload.bulan));
    const totalDeductions = listAbsen.reduce((sum, a) => sum + (a.potonganTerlambat || 0), 0);

    const baseSalary = emp.gajiPokok;
    const allowances = emp.tunjanganJabatan + emp.uangTransport + emp.uangMakan;
    const extra = payload.uangLembur + payload.bonus;
    const totalNetGaji = (baseSalary + allowances + extra) - totalDeductions;

    const payId = `PAY-${payload.bulan.replace('-', '')}-${payload.karyawanId}`;

    const newPayroll: Payroll = {
      id: payId,
      karyawanId: payload.karyawanId,
      nama: emp.nama,
      bulan: payload.bulan,
      gajiPokok: emp.gajiPokok,
      tunjanganJabatan: emp.tunjanganJabatan,
      uangTransport: emp.uangTransport,
      uangMakan: emp.uangMakan,
      uangLembur: payload.uangLembur,
      bonus: payload.bonus,
      potonganTerlambat: totalDeductions,
      totalGaji: totalNetGaji,
      tanggalPembuatan: new Date().toISOString().split('T')[0]
    };

    const existingIdx = db.payroll.findIndex(p => p.id === payId);
    if (existingIdx !== -1) {
      db.payroll[existingIdx] = newPayroll;
    } else {
      db.payroll.push(newPayroll);
    }

    saveDB(db);
    return { success: true, payId, total: totalNetGaji };
  },

  getReportsSummary: () => {
    const db = getDB();
    return {
      totalKaryawan: db.karyawan.length,
      totalAbsensi: db.absensi.length,
      totalCuti: db.cuti.length,
      totalPayroll: db.payroll.length,
      karyawans: db.karyawan,
      absensis: db.absensi,
      cutis: db.cuti,
      payrolls: db.payroll
    };
  }
};
