export const KODE_GS = `/**
 * Google Apps Script - HRM (Human Resource Management) Backend Core
 * File: Kode.gs
 * 
 * Sistem Manajemen SDM terintegrasi dengan Google Sheets sebagai Database.
 * Menangani:
 * - Autentikasi Karyawan & Deteksi Role (Admin / User)
 * - Inisialisasi Database Otomatis jika sheet belum terbentuk
 * - Pengelolaan Data Karyawan (CRUD)
 * - Pengaturan Jadwal Kerja & Aturan Keterlambatan
 * - Pencatatan Kehadiran (Clock In / Clock Out) dengan validasi 1 absensi per hari
 * - Manajemen Pengajuan Cuti & Approval oleh Admin
 * - Pembuatan Payroll Karyawan dengan 7 komponen komparatif
 * - Penarikan Kehadiran, Payroll & Statistik Laporan
 */

// Membuka file aplikasi web
function doGet() {
  return HtmlService.createTemplateFromFile('Index')
      .evaluate()
      .setTitle('Portal HRM - Google Apps Script')
      .addMetaTag('viewport', 'width=device-width, initial-scale=1')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// Helper untuk inisialisasi sheet database jika belum ada
function initDatabase() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // 1. Sheet KARYAWAN
  let sheetKaryawan = ss.getSheetByName('KARYAWAN');
  if (!sheetKaryawan) {
    sheetKaryawan = ss.insertSheet('KARYAWAN');
    sheetKaryawan.appendRow([
      'ID', 'Nama', 'Email', 'Jabatan', 'Gaji Pokok', 
      'Tunjangan Jabatan', 'Uang Transport', 'Uang Makan', 'Role'
    ]);
    // Seed data admin default
    sheetKaryawan.appendRow([
      'EMP-001', 'Budi Santoso', 'admin@gashrm.com', 'HR Admin', 
      8500000, 1500000, 500000, 600000, 'Admin'
    ]);
    sheetKaryawan.appendRow([
      'EMP-002', 'Siti Rahma', 'siti@gashrm.com', 'Software Engineer', 
      7500000, 1000000, 450000, 650000, 'User'
    ]);
    sheetKaryawan.appendRow([
      'EMP-003', 'Rian Wijaya', 'rian@gashrm.com', 'UI Designer', 
      6500000, 800000, 450000, 650000, 'User'
    ]);
  }
  
  // 2. Sheet JADWAL
  let sheetJadwal = ss.getSheetByName('JADWAL');
  if (!sheetJadwal) {
    sheetJadwal = ss.insertSheet('JADWAL');
    sheetJadwal.appendRow(['Hari', 'Is Libur', 'Jam Masuk', 'Jam Pulang', 'Toleransi (Menit)', 'Potongan Per Menit']);
    const hariDefault = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
    hariDefault.forEach((hari) => {
      const isLibur = (hari === 'Sabtu' || hari === 'Minggu') ? 'YA' : 'TIDAK';
      sheetJadwal.appendRow([hari, isLibur, '08:00', '17:00', 15, 5000]);
    });
  }
  
  // 3. Sheet ABSENSI
  let sheetAbsensi = ss.getSheetByName('ABSENSI');
  if (!sheetAbsensi) {
    sheetAbsensi = ss.insertSheet('ABSENSI');
    sheetAbsensi.appendRow([
      'ID', 'Karyawan ID', 'Nama', 'Tanggal', 'Jam Masuk', 
      'Jam Pulang', 'Status', 'Terlambat (Menit)', 'Potongan Terlambat'
    ]);
  }
  
  // 4. Sheet CUTI
  let sheetCuti = ss.getSheetByName('CUTI');
  if (!sheetCuti) {
    sheetCuti = ss.insertSheet('CUTI');
    sheetCuti.appendRow(['Ref ID', 'Karyawan ID', 'Nama', 'Tanggal Mulai', 'Tanggal Selesai', 'Alasan', 'Status']);
  }
  
  // 5. Sheet PAYROLL
  let sheetPayroll = ss.getSheetByName('PAYROLL');
  if (!sheetPayroll) {
    sheetPayroll = ss.insertSheet('PAYROLL');
    sheetPayroll.appendRow([
      'Invoice ID', 'Karyawan ID', 'Nama', 'Bulan', 'Gaji Pokok', 
      'Tunjangan Jabatan', 'Uang Transport', 'Uang Makan', 'Uang Lembur', 
      'Bonus', 'Potongan Terlambat', 'Total Gaji', 'Tanggal Pembuatan'
    ]);
  }
  
  return { status: "Success", message: "Database berhasil diinisialisasi" };
}

// Pembacaan baris sheet menjadi objek JSON dinamik
function getSheetAsObjects(sheetName) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    initDatabase();
    sheet = ss.getSheetByName(sheetName);
  }
  
  const range = sheet.getDataRange();
  if (sheet.getLastRow() === 0) return [];
  
  const values = range.getValues();
  const headers = values[0];
  const objList = [];
  
  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    const obj = {};
    for (let j = 0; j < headers.length; j++) {
      obj[headers[j].toString().trim()] = row[j];
    }
    objList.push(obj);
  }
  return objList;
}

// Cari Karyawan Berdasarkan Email untuk Login
function loginUser(email) {
  if (!email) return { success: false, message: "Email tidak boleh kosong" };
  const karyawans = getSheetAsObjects('KARYAWAN');
  const user = karyawans.find(k => k['Email'].toString().toLowerCase() === email.toLowerCase());
  
  if (user) {
    return { success: true, user: user };
  } else {
    return { success: false, message: "Karyawan tidak terdaftar" };
  }
}

// ----------------------------------------------------
// MODUL KARYAWAN (CRUD)
// ----------------------------------------------------
function getEmployees() {
  return getSheetAsObjects('KARYAWAN');
}

function processAddEmployee(employee) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('KARYAWAN');
  const size = sheet.getLastRow() - 1;
  const newId = 'EMP-' + String(100 + size + 1).substring(1);
  
  sheet.appendRow([
    newId,
    employee.nama,
    employee.email,
    employee.jabatan,
    parseFloat(employee.gajiPokok || 0),
    parseFloat(employee.tunjanganJabatan || 0),
    parseFloat(employee.uangTransport || 0),
    parseFloat(employee.uangMakan || 0),
    employee.role || 'User'
  ]);
  return { success: true, id: newId };
}

function processUpdateEmployee(employee) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('KARYAWAN');
  const data = sheet.getDataRange().getValues();
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === employee.id) {
      sheet.getRange(i + 1, 2, 1, 8).setValues([[
        employee.nama,
        employee.email,
        employee.jabatan,
        parseFloat(employee.gajiPokok || 0),
        parseFloat(employee.tunjanganJabatan || 0),
        parseFloat(employee.uangTransport || 0),
        parseFloat(employee.uangMakan || 0),
        employee.role
      ]]);
      return { success: true };
    }
  }
  return { success: false, message: "Employee ID tidak ditemukan" };
}

function processDeleteEmployee(employeeId) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('KARYAWAN');
  const data = sheet.getDataRange().getValues();
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === employeeId) {
      sheet.deleteRow(i + 1);
      return { success: true };
    }
  }
  return { success: false, message: "Karyawan ID tidak ditemukan" };
}

// ----------------------------------------------------
// MODUL JADWAL KERJA
// ----------------------------------------------------
function getSchedules() {
  return getSheetAsObjects('JADWAL');
}

function updateSchedules(schedules) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('JADWAL');
  
  // Kosongkan dan tulis ulang jadwal demi kesederhanaan
  sheet.clear();
  sheet.appendRow(['Hari', 'Is Libur', 'Jam Masuk', 'Jam Pulang', 'Toleransi (Menit)', 'Potongan Per Menit']);
  
  schedules.forEach(s => {
    sheet.appendRow([
      s.hari,
      s.isLibur,
      s.jamMasuk,
      s.jamPulang,
      parseInt(s.toleransiMenit || 0),
      parseFloat(s.potonganPerMinutes || s.potonganPerMenit || 0)
    ]);
  });
  return { success: true };
}

// Helper format Tanggal ke YYYY-MM-DD
function formatDate(date) {
  const d = new Date(date);
  const month = '' + (d.getMonth() + 1);
  const day = '' + d.getDate();
  const year = d.getFullYear();

  return [year, month.padStart(2, '0'), day.padStart(2, '0')].join('-');
}

// ----------------------------------------------------
// MODUL ABSENSI
// ----------------------------------------------------
function getTodayAttendance(employeeId) {
  const todayStr = formatDate(new Date());
  const absensis = getSheetAsObjects('ABSENSI');
  
  const todayLog = absensis.find(a => 
    a['Karyawan ID'].toString() === employeeId && 
    (a['Tanggal'].toString() === todayStr || formatDate(a['Tanggal']) === todayStr)
  );
  return todayLog || null;
}

function getDayName(date) {
  const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  return days[date.getDay()];
}

function doClockIn(employeeId, testTimeStr) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rawDate = new Date();
  
  // Parameter testTimeStr digunakan untuk simulasi jam khusus (bila ada)
  let currentTime = rawDate;
  if(testTimeStr) {
    const parts = testTimeStr.split(":");
    currentTime.setHours(parseInt(parts[0]), parseInt(parts[1]), parts[2] ? parseInt(parts[2]) : 0);
  }
  
  const tanggalStr = formatDate(currentTime);
  const jamMasukStr = currentTime.toTimeString().split(' ')[0];
  
  // Validasi: Pastikan Karyawan ada
  const karyawans = getSheetAsObjects('KARYAWAN');
  const emp = karyawans.find(k => k['ID'].toString() === employeeId);
  if (!emp) return { success: false, message: "Karyawan tidak ditemukan" };
  
  // Validasi: Cek duplicate absensi hari ini
  const existing = getTodayAttendance(employeeId);
  if (existing) return { success: false, message: "Karyawan sudah melakukan clock-in hari ini" };
  
  // Cek Aturan Jadwal Kerja
  const hariSkg = getDayName(currentTime);
  const schedules = getSheetAsObjects('JADWAL');
  const sched = schedules.find(s => s['Hari'].toString() === hariSkg) || {
    'Is Libur': 'TIDAK', 'Jam Masuk': '08:00', 'Toleransi (Menit)': 15, 'Potongan Per Menit': 5000
  };
  
  // Hitung Keterlambatan
  let status = 'Tepat Waktu';
  let terlambatMenit = 0;
  let potongan = 0;
  
  const isCuti = false; // cek jika disetujui cuti
  
  if (sched['Is Libur'] === 'YA') {
    status = 'Tepat Waktu';
  } else {
    // Parsing target jam masuk
    const jamMasukTarget = sched['Jam Masuk'].toString().split(':'); // ["08", "00"]
    const targetTime = new Date(currentTime);
    targetTime.setHours(parseInt(jamMasukTarget[0]), parseInt(jamMasukTarget[1]), 0, 0);
    
    // Perbandingan waktu
    if (currentTime.getTime() > targetTime.getTime()) {
      const diffMs = currentTime.getTime() - targetTime.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const toleransi = parseInt(sched['Toleransi (Menit)'] || 0);
      
      if (diffMins > toleransi) {
        status = 'Terlambat';
        terlambatMenit = diffMins;
        potongan = diffMins * parseFloat(sched['Potongan Per Menit'] || 0);
      }
    }
  }
  
  // Append baris ke Absensi
  const sheetAbsensi = ss.getSheetByName('ABSENSI');
  const uniqId = 'ATT-' + Utilities.getUuid().substring(0, 8).toUpperCase();
  
  sheetAbsensi.appendRow([
    uniqId,
    employeeId,
    emp['Nama'],
    tanggalStr,
    jamMasukStr,
    '-', // Jam Pulang (belum diisi)
    status,
    terlambatMenit,
    potongan
  ]);
  
  return { 
    success: true, 
    data: { 
      id: uniqId, status: status, masuk: jamMasukStr, 
      terlambat: terlambatMenit, potongan: potongan 
    } 
  };
}

function doClockOut(employeeId, testTimeStr) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rawDate = new Date();
  
  let currentTime = rawDate;
  if(testTimeStr) {
    const parts = testTimeStr.split(":");
    currentTime.setHours(parseInt(parts[0]), parseInt(parts[1]), parts[2] ? parseInt(parts[2]) : 0);
  }
  
  const jamPulangStr = currentTime.toTimeString().split(' ')[0];
  const todayStr = formatDate(currentTime);
  
  const sheetAbsensi = ss.getSheetByName('ABSENSI');
  const data = sheetAbsensi.getDataRange().getValues();
  
  for (let i = 1; i < data.length; i++) {
    const rowEmpId = data[i][1].toString();
    const rowDate = formatDate(data[i][3]);
    
    if (rowEmpId === employeeId && rowDate === todayStr) {
      // Pastikan belum clock out
      if (data[i][5] !== '-') {
        return { success: false, message: "Karyawan sudah melakukan clock-out hari ini." };
      }
      
      // Update kolom Jam Pulang (Kolom ke-6, indeks baris i+1)
      sheetAbsensi.getRange(i + 1, 6).setValue(jamPulangStr);
      return { success: true, data: { keluar: jamPulangStr } };
    }
  }
  
  return { success: false, message: "Tidak ditemukan data Clock-In untuk hari ini." };
}

// ----------------------------------------------------
// MODUL CUTI (LEAVE MANAGEMENT)
// ----------------------------------------------------
function getLeaves() {
  return getSheetAsObjects('CUTI');
}

function submitLeave(employeeId, dateStart, dateEnd, reason) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('CUTI');
  const rangeId = 'LV-' + Utilities.getUuid().substring(0, 5).toUpperCase();
  
  // Ambil nama karyawan
  const karyawans = getSheetAsObjects('KARYAWAN');
  const emp = karyawans.find(k => k['ID'].toString() === employeeId);
  const namaEmp = emp ? emp['Nama'] : 'Karyawan';
  
  sheet.appendRow([
    rangeId,
    employeeId,
    namaEmp,
    formatDate(dateStart),
    formatDate(dateEnd),
    reason,
    'Pending'
  ]);
  return { success: true };
}

function updateLeaveStatus(leaveId, newStatus) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('CUTI');
  const data = sheet.getDataRange().getValues();
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0].toString() === leaveId) {
      sheet.getRange(i + 1, 7).setValue(newStatus);
      
      // Jika disetujui, buat absensinya otomatis sebagai "Cuti" agar tidak dianggap Alpa/Alfa
      if (newStatus === 'Approved') {
        const empId = data[i][1];
        const empNama = data[i][2];
        const tglMulai = new Date(data[i][3]);
        const tglSelesai = new Date(data[i][4]);
        const sheetAbsen = ss.getSheetByName('ABSENSI');
        
        let cursor = new Date(tglMulai);
        while (cursor <= tglSelesai) {
          const tglString = formatDate(cursor);
          // Tambahkan status absen "Cuti" untuk tanggal-tanggal tersebut
          const randId = 'ATT-LV-' + Utilities.getUuid().substring(0, 4).toUpperCase();
          sheetAbsen.appendRow([
            randId,
            empId,
            empNama,
            tglString,
            '08:00',
            '17:00',
            'Cuti',
            0,
            0
          ]);
          cursor.setDate(cursor.getDate() + 1);
        }
      }
      return { success: true };
    }
  }
  return { success: false, message: "ID Cuti tidak ditemukan" };
}

// ----------------------------------------------------
// MODUL PAYROLL (GAJI)
// ----------------------------------------------------
function getPayrolls() {
  return getSheetAsObjects('PAYROLL');
}

/**
 * Menghitung dan menyimpan rincian gaji bulanan karyawan
 */
function processAddPayroll(payload) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheetPay = ss.getSheetByName('PAYROLL');
  const karyawans = getSheetAsObjects('KARYAWAN');
  
  const employeeId = payload.karyawanId;
  const bulan = payload.bulan; // e.g. "2026-06"
  
  const emp = karyawans.find(k => k['ID'].toString() === employeeId);
  if (!emp) return { success: false, message: "Karyawan tidak ditemukan" };
  
  // Ambil semua data absensi karyawan di bulan bersangkutan
  const fileAbsen = getSheetAsObjects('ABSENSI');
  let totalPotonganTerlambat = 0;
  
  fileAbsen.forEach(a => {
    const tgl = a['Tanggal'];
    const tglParsed = formatDate(new Date(tgl)); // YYYY-MM-DD
    const isThisMonth = tglParsed.startsWith(bulan);
    
    if (a['Karyawan ID'].toString() === employeeId && isThisMonth) {
      totalPotonganTerlambat += parseFloat(a['Potongan Terlambat'] || 0);
    }
  });
  
  const gajiPokok = parseFloat(emp['Gaji Pokok'] || 0);
  const tunjJabatan = parseFloat(emp['Tunjangan Jabatan'] || 0);
  const transport = parseFloat(emp['Uang Transport'] || 0);
  const makan = parseFloat(emp['Uang Makan'] || 0);
  const lembur = parseFloat(payload.uangLembur || 0);
  const bonus = parseFloat(payload.bonus || 0);
  
  const totalDiterima = (gajiPokok + tunjJabatan + transport + makan + lembur + bonus) - totalPotonganTerlambat;
  const payId = 'PAY-' + bulan.replace('-', '') + '-' + employeeId;
  
  // Cek apakah invoice gajinya sudah pernah dibuat untuk bulan ini
  const payrolls = getSheetAsObjects('PAYROLL');
  const existingIdxStr = payrolls.findIndex(p => p['Invoice ID'] === payId);
  
  if (existingIdxStr !== -1) {
    // Skenario update jika sudah ada
    sheetPay.getRange(existingIdxStr + 2, 5, 1, 8).setValues([[
      gajiPokok,
      tunjJabatan,
      transport,
      makan,
      lembur,
      bonus,
      totalPotonganTerlambat,
      totalDiterima
    ]]);
  } else {
    // Append Baru
    sheetPay.appendRow([
      payId,
      employeeId,
      emp['Nama'],
      bulan,
      gajiPokok,
      tunjJabatan,
      transport,
      makan,
      lembur,
      bonus,
      totalPotonganTerlambat,
      totalDiterima,
      formatDate(new Date())
    ]);
  }
  
  return { success: true, payId: payId, total: totalDiterima };
}

// ----------------------------------------------------
// MODUL LAPORAN & STATISTIK
// ----------------------------------------------------
function getReportsSummary() {
  const kList = getSheetsData('KARYAWAN') || getEmployees();
  const aList = getSheetsData('ABSENSI') || getSheetAsObjects('ABSENSI');
  const cList = getSheetsData('CUTI') || getLeaves();
  const pList = getSheetsData('PAYROLL') || getPayrolls();
  
  return {
    totalKaryawan: kList.length,
    totalAbsensi: aList.length,
    totalCuti: cList.length,
    totalPayroll: pList.length,
    karyawans: kList,
    absensis: aList,
    cutis: cList,
    payrolls: pList
  };
}

// Helper generic jika ada kegagalan internal
function getSheetsData(sheetName) {
  try {
    return getSheetAsObjects(sheetName);
  } catch(e) {
    return [];
  }
}
`;

export const INDEX_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>HRM Portal - Google Apps Script</title>
  <!-- Tailwind CSS -->
  <script src="https://cdn.tailwindcss.com"></script>
  <!-- Google Fonts Inter -->
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>
    body {
      font-family: 'Inter', sans-serif;
    }
  </style>
</head>
<body class="bg-slate-50 min-h-screen text-slate-800">
  
  <div id="app" class="max-w-6xl mx-auto p-4">
    <!-- Header -->
    <header class="mb-6 flex justify-between items-center bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
      <div>
        <h1 class="text-2xl font-bold text-teal-700 tracking-tight">Portal HRM</h1>
        <p class="text-xs text-slate-500 mt-1">Sistem SDM & Absensi Terintegrasi Google Spreadsheet</p>
      </div>
      <div id="userInfo" class="hidden flex items-center gap-4">
        <div class="text-right">
          <p id="userRoleBadge" class="text-[10px] uppercase tracking-wider font-semibold bg-teal-100 text-teal-800 px-2 py-0.5 rounded-full inline-block mb-1"></p>
          <p id="userNameDisplay" class="font-semibold text-slate-700 text-sm"></p>
        </div>
        <button onclick="handleLogout()" class="bg-rose-50 text-rose-600 hover:bg-rose-100 px-3 py-1.5 rounded-xl text-xs font-semibold transition">Logout</button>
      </div>
    </header>

    <!-- Login Section -->
    <section id="loginSec" class="max-w-md mx-auto my-12 bg-white rounded-2xl shadow-md border border-slate-100 p-8">
      <h2 class="text-xl font-bold text-slate-800 text-center mb-1">Masuk Karyawan</h2>
      <p class="text-xs text-slate-400 text-center mb-6">Gunakan email yang terdaftar pada Sheet KARYAWAN</p>
      
      <div class="space-y-4">
        <div>
          <label class="block text-xs font-medium text-slate-500 mb-1">Alamat Email</label>
          <input type="email" id="loginEmail" placeholder="contoh: siti@gashrm.com" class="w-full text-sm border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition">
        </div>
        <button id="loginBtn" onclick="handleLogin()" class="w-full bg-teal-600 hover:bg-teal-700 text-white font-medium text-sm rounded-xl py-2.5 transition mt-2">Login Portal</button>
        <p id="loginError" class="text-rose-500 text-xs hidden text-center mt-2"></p>
      </div>
    </section>

    <!-- Main Workspace (Hidden before Login) -->
    <div id="mainSec" class="hidden grid grid-cols-1 md:grid-cols-4 gap-6">
      
      <!-- Side Nav -->
      <aside class="md:col-span-1 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm h-fit space-y-1">
        <p class="text-[10px] text-slate-400 font-bold px-3 py-1 uppercase tracking-wider">Navigasi Utama</p>
        
        <button onclick="switchTab('tabAbsen')" id="btn-tabAbsen" class="nav-btn w-full text-left px-3 py-2 rounded-xl text-sm font-medium transition duration-150 flex items-center gap-2 text-teal-600 bg-teal-50">
          🕒 Mandiri Absensi
        </button>
        <button onclick="switchTab('tabCuti')" id="btn-tabCuti" class="nav-btn w-full text-left px-3 py-2 rounded-xl text-sm font-medium transition duration-150 flex items-center gap-2 text-slate-600 hover:bg-slate-50">
          📄 Pengajuan Cuti
        </button>
        <button onclick="switchTab('tabGaji')" id="btn-tabGaji" class="nav-btn w-full text-left px-3 py-2 rounded-xl text-sm font-medium transition duration-150 flex items-center gap-2 text-slate-600 hover:bg-slate-50">
          💰 Slip Gaji Saya
        </button>
        
        <!-- Admin-Only menu placeholder -->
        <div id="adminMenu" class="hidden pt-4 mt-2 border-t border-slate-100 space-y-1">
          <p class="text-[10px] text-rose-500 font-bold px-3 py-1 uppercase tracking-wider">HR Admin Panel</p>
          <button onclick="switchTab('tabKelolaKaryawan')" id="btn-tabKelolaKaryawan" class="nav-btn w-full text-left px-3 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 flex items-center gap-2">
            👥 Kelola Karyawan
          </button>
          <button onclick="switchTab('tabAturJadwal')" id="btn-tabAturJadwal" class="nav-btn w-full text-left px-3 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 flex items-center gap-2">
            ⚙️ Atur Jadwal Kerja
          </button>
          <button onclick="switchTab('tabApproveCuti')" id="btn-tabApproveCuti" class="nav-btn w-full text-left px-3 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 flex items-center gap-2">
            ✅ Persetujuan Cuti
          </button>
          <button onclick="switchTab('tabProsesPayroll')" id="btn-tabProsesPayroll" class="nav-btn w-full text-left px-3 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 flex items-center gap-2">
            💸 Kalkulasi Payroll
          </button>
          <button onclick="switchTab('tabLaporan')" id="btn-tabLaporan" class="nav-btn w-full text-left px-3 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 flex items-center gap-2">
            📊 Laporan & Rekap
          </button>
        </div>
      </aside>

      <!-- Content Workspace -->
      <main class="md:col-span-3 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm min-h-[400px]">
        
        <!-- MODULE ABSENSI (User & Admin) -->
        <section id="tabAbsen" class="workspace-tab space-y-6">
          <div class="border-b border-slate-100 pb-4">
            <h3 class="text-lg font-bold text-slate-800">Presensi Harian</h3>
            <p class="text-xs text-slate-400">Silakan lakukan Clock-In dan Clock-Out tepat pada jam kerja Anda.</p>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-6 rounded-2xl">
            <!-- Clock Section -->
            <div class="flex flex-col justify-center items-center p-4 border-r border-slate-200">
              <span class="text-[10px] uppercase font-bold tracking-widest text-teal-600">Simulasi Waktu</span>
              <div id="liveClock" class="text-3xl font-bold font-mono text-slate-800 my-2">--:--:--</div>
              <div id="liveDate" class="text-xs text-slate-400">Hari ini</div>
            </div>
            
            <!-- Actions Section -->
            <div class="flex flex-col justify-center space-y-3">
              <div id="absenBadge" class="text-center md:text-left">
                <!-- Status badge dynamic -->
              </div>
              <div class="flex gap-4">
                <button id="btnClockIn" onclick="clockInAction()" class="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-medium text-sm py-3 rounded-xl shadow-xs transition duration-150 disabled:bg-slate-200 disabled:text-slate-400">
                  Clock In
                </button>
                <button id="btnClockOut" onclick="clockOutAction()" class="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-medium text-sm py-3 rounded-xl shadow-xs transition duration-150 disabled:bg-slate-200 disabled:text-slate-400">
                  Clock Out
                </button>
              </div>
              <p class="text-[10px] text-slate-400 text-center block leading-relaxed">Maksimal satu kali siklus kehadiran per hari. Status terlambat otomatis terpotong gaji saat sirkulasi payroll bulanan.</p>
            </div>
          </div>
          
          <!-- Catatan Absen Hari ini -->
          <div>
            <h4 class="text-sm font-semibold text-slate-700 mb-3">Log Absensi Hari Ini</h4>
            <div class="border rounded-xl p-4 text-xs space-y-2 bg-slate-50/50">
              <div class="flex justify-between border-b pb-1.5 border-dashed">
                <span class="text-slate-500">Jam Masuk (Clock In):</span>
                <span id="logClockIn" class="font-mono font-medium text-slate-700">-</span>
              </div>
              <div class="flex justify-between border-b pb-1.5 border-dashed">
                <span class="text-slate-500">Jam Pulang (Clock Out):</span>
                <span id="logClockOut" class="font-mono font-medium text-slate-700">-</span>
              </div>
              <div class="flex justify-between border-b pb-1.5 border-dashed">
                <span class="text-slate-500">Keterangan:</span>
                <span id="logStatus" class="font-bold text-slate-700">-</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Potongan Gaji Terlambat:</span>
                <span id="logPotongan" class="font-mono text-rose-500 font-semibold">Rp 0</span>
              </div>
            </div>
          </div>
        </section>

        <!-- MODULE CUTI -->
        <section id="tabCuti" class="workspace-tab hidden space-y-6">
          <div class="border-b border-slate-100 pb-4">
            <h3 class="text-lg font-bold text-slate-800">Form Pengajuan Cuti</h3>
            <p class="text-xs text-slate-400">Ajukan ijin tidak masuk kerja agar tidak terhitung Alpa.</p>
          </div>
          
          <div class="grid grid-cols-1 gap-4 max-w-lg">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-500 mb-1">Tanggal Mulai</label>
                <input type="date" id="cutiMulai" class="w-full border rounded-xl px-3 py-2 text-sm">
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-500 mb-1">Tanggal Selesai</label>
                <input type="date" id="cutiSelesai" class="w-full border rounded-xl px-3 py-2 text-sm">
              </div>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1">Alasan Pengajuan</label>
              <textarea id="cutiAlasan" rows="3" placeholder="Sebutkan alasan (Sakit, keperluan keluarga, atau liburan tahunan)" class="w-full border rounded-xl px-3 py-2 text-sm"></textarea>
            </div>
            <button onclick="submitLeaveAction()" class="bg-teal-600 hover:bg-teal-700 text-white font-medium text-sm py-2 px-4 rounded-xl transition w-fit">Kirim Pengajuan Cuti</button>
          </div>

          <div class="pt-6">
            <h4 class="text-sm font-semibold text-slate-700 mb-3">Histori Pengajuan Cuti Anda</h4>
            <div class="overflow-x-auto border rounded-xl bg-white">
              <table class="w-full text-xs text-left">
                <thead class="bg-slate-50 text-slate-500 uppercase tracking-widest text-[9px] border-b">
                  <tr>
                    <th class="px-4 py-2">ID</th>
                    <th class="px-4 py-2">Mulai</th>
                    <th class="px-4 py-2">Selesai</th>
                    <th class="px-4 py-2">Alasan</th>
                    <th class="px-4 py-2 text-center">Status</th>
                  </tr>
                </thead>
                <tbody id="historiCutiRow" class="divide-y">
                  <!-- Dynamic from database -->
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- MODULE SLIP GAJI SAYA -->
        <section id="tabGaji" class="workspace-tab hidden space-y-6">
          <div class="border-b border-slate-100 pb-4">
            <h3 class="text-lg font-bold text-slate-800">Slip Gaji Saya</h3>
            <p class="text-xs text-slate-400">Rincian pendapatan gaji bulanan Anda yang telah diproses HR.</p>
          </div>
          
          <div id="noSlipAlert" class="bg-amber-50 border border-amber-200 text-amber-800 text-xs p-4 rounded-xl flex items-center justify-between">
            <span>Belum terdapat laporan penerimaan slip gaji untuk ID Karyawan Anda pada bulan ini.</span>
          </div>

          <!-- Payslip layout -->
          <div id="slipKaryawanBox" class="hidden border border-slate-200 rounded-2xl p-6 bg-white space-y-4 shadow-xs">
            <div class="flex justify-between border-b pb-4">
              <div>
                <p class="text-lg font-bold text-slate-800" id="slipKaryawanName">Nama Karyawan</p>
                <p class="text-xs text-slate-400" id="slipKaryawanJabatan">Jabatan</p>
              </div>
              <div class="text-right">
                <p class="text-xs font-mono text-slate-400" id="slipKaryawanInv">Invoice ID</p>
                <p class="text-xs font-semibold text-teal-700" id="slipKaryawanBulan">Bulan</p>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              <!-- Pendapatan -->
              <div class="border rounded-xl p-4 space-y-2 bg-teal-50/20 block">
                <p class="font-bold text-teal-800 mb-2 border-b/20 pb-1">➕ PENDAPATAN & TUNJANGAN</p>
                <div class="flex justify-between"><span class="text-slate-500">Gaji Pokok:</span><span id="slipGajiPokok">Rp 0</span></div>
                <div class="flex justify-between"><span class="text-slate-500">Tunjangan Jabatan:</span><span id="slipTunjangan">Rp 0</span></div>
                <div class="flex justify-between"><span class="text-slate-500">Uang Transport:</span><span id="slipTransport">Rp 0</span></div>
                <div class="flex justify-between"><span class="text-slate-500">Uang Makan:</span><span id="slipMakan">Rp 0</span></div>
                <div class="flex justify-between"><span class="text-slate-500">Uang Lembur:</span><span id="slipLembur">Rp 0</span></div>
                <div class="flex justify-between"><span class="text-slate-500">Bonus:</span><span id="slipBonus">Rp 0</span></div>
              </div>
              <!-- Potongan -->
              <div class="border rounded-xl p-4 space-y-2 bg-rose-50/20 block">
                <p class="font-bold text-rose-800 mb-2 border-b/20 pb-1">➖ POTONGAN</p>
                <div class="flex justify-between"><span class="text-slate-500">Sanksi Keterlambatan Absensi:</span><span id="slipDeduction" class="text-rose-600 font-medium">Rp 0</span></div>
              </div>
            </div>

            <div class="border-t pt-4 flex justify-between items-center bg-slate-50 p-4 rounded-xl">
              <span class="text-sm font-bold text-slate-700">TOTAL DITERIMA (NETTO)</span>
              <span class="text-xl font-bold text-teal-600 font-mono" id="slipNetto">Rp 0</span>
            </div>
          </div>
        </section>

        <!-- MODULE KELOLA KARYAWAN (Admin Only) -->
        <section id="tabKelolaKaryawan" class="workspace-tab hidden space-y-6">
          <div class="flex justify-between items-center border-b border-slate-100 pb-4">
            <div>
              <h3 class="text-lg font-bold text-slate-800">Manajemen Karyawan</h3>
              <p class="text-xs text-slate-400">Tambahkan, modifikasi, atau hapus database karyawan internal.</p>
            </div>
            <button onclick="openAddEmpModel()" class="bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold px-3 py-2 rounded-xl transition">+ Tambah Karyawan</button>
          </div>

          <!-- Tambah Form (Inline Collapse) -->
          <div id="addEmpBox" class="hidden border rounded-2xl p-4 bg-slate-50 space-y-4">
            <h4 class="font-semibold text-sm " id="empFormTitle">Karyawan Baru</h4>
            <input type="hidden" id="empFormId">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label class="block text-slate-500 mb-1">Nama Lengkap</label>
                <input type="text" id="empFormNama" class="w-full border rounded-lg p-2 bg-white">
              </div>
              <div>
                <label class="block text-slate-500 mb-1">Alamat Email</label>
                <input type="email" id="empFormEmail" class="w-full border rounded-lg p-2 bg-white">
              </div>
              <div>
                <label class="block text-slate-500 mb-1">Jabatan / Posisi</label>
                <input type="text" id="empFormJabatan" class="w-full border rounded-lg p-2 bg-white">
              </div>
              <div>
                <label class="block text-slate-500 mb-1">Role Aplikasi</label>
                <select id="empFormRole" class="w-full border rounded-lg p-2 bg-white">
                  <option value="User">User / Karyawan</option>
                  <option value="Admin">HR Admin</option>
                </select>
              </div>
              <div>
                <label class="block text-slate-500 mb-1">Gaji Pokok</label>
                <input type="number" id="empFormGaji" class="w-full border rounded-lg p-2 bg-white">
              </div>
              <div>
                <label class="block text-slate-500 mb-1">Tunjangan Jabatan</label>
                <input type="number" id="empFormTunjangan" class="w-full border rounded-lg p-2 bg-white">
              </div>
              <div>
                <label class="block text-slate-500 mb-1">Uang Transportasi</label>
                <input type="number" id="empFormTransport" class="w-full border rounded-lg p-2 bg-white">
              </div>
              <div>
                <label class="block text-slate-500 mb-1">Uang Makan</label>
                <input type="number" id="empFormMakan" class="w-full border rounded-lg p-2 bg-white">
              </div>
            </div>
            <div class="flex gap-2">
              <button onclick="submitEmployee()" class="bg-teal-600 hover:bg-teal-700 text-white text-xs px-4 py-2 rounded-lg transition">Simpan Karyawan</button>
              <button onclick="closeAddEmpBox()" class="bg-slate-200 text-slate-700 text-xs px-4 py-2 rounded-lg transition">Batalkan</button>
            </div>
          </div>

          <!-- Karyawan Table -->
          <div class="overflow-x-auto border rounded-xl">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-50 text-slate-500 uppercase tracking-widest text-[9px] border-b">
                <tr>
                  <th class="px-4 py-3">ID / Nama</th>
                  <th class="px-4 py-3">Email</th>
                  <th class="px-4 py-3">Jabatan</th>
                  <th class="px-4 py-3 text-right">Gaji Pokok</th>
                  <th class="px-4 py-3">Role</th>
                  <th class="px-4 py-3 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody id="employeesTableBody" class="divide-y bg-white">
                <!-- Dynamic from database -->
              </tbody>
            </table>
          </div>
        </section>

        <!-- MODULE ATUR JADWAL KERJA (Admin) -->
        <section id="tabAturJadwal" class="workspace-tab hidden space-y-6">
          <div class="border-b border-slate-100 pb-4">
            <h3 class="text-lg font-bold text-slate-800">Skema Jam & Jadwal Kerja</h3>
            <p class="text-xs text-slate-400">Atur hari libur, waktu kedatangan wajib, dan denda sanksi keterlambatan.</p>
          </div>
          
          <div id="scheduleAlert" class="hidden bg-emerald-50 text-emerald-800 border-emerald-200 border p-3 rounded-xl text-xs">
            Jadwal diperbarui secara sukses.
          </div>

          <div class="space-y-4">
            <div class="overflow-x-auto border rounded-xl">
              <table class="w-full text-xs text-left">
                <thead class="bg-slate-50 text-slate-500 uppercase tracking-widest text-[9px] border-b">
                  <tr>
                    <th class="px-4 py-2.5">Hari</th>
                    <th class="px-4 py-2.5">Status Libur</th>
                    <th class="px-4 py-2.5">Jam Masuk</th>
                    <th class="px-4 py-2.5">Jam Pulang</th>
                    <th class="px-4 py-2.5">Toleransi (Mnt)</th>
                    <th class="px-4 py-2.5">Potongan / Mnt</th>
                  </tr>
                </thead>
                <tbody id="jadwalRows" class="divide-y bg-white">
                  <!-- Dynamic JS -->
                </tbody>
              </table>
            </div>
            
            <button onclick="saveSchedulesAction()" class="bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition shadow-xs">
              Simpan Skema Akurat
            </button>
          </div>
        </section>

        <!-- MODULE APPROVAL CUTI (Admin Only) -->
        <section id="tabApproveCuti" class="workspace-tab hidden space-y-6">
          <div class="border-b border-slate-100 pb-4">
            <h3 class="text-lg font-bold text-slate-800">Verifikasi Pengajuan Cuti</h3>
            <p class="text-xs text-slate-400">Setujui pengajuan cuti yang didaftarkan oleh karyawan.</p>
          </div>

          <div class="overflow-x-auto border rounded-xl">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-50 text-slate-500 uppercase tracking-widest text-[9px] border-b">
                <tr>
                  <th class="px-4 py-3">Karyawan</th>
                  <th class="px-4 py-3">Periode</th>
                  <th class="px-4 py-3 font-medium">Alasan</th>
                  <th class="px-4 py-3 text-center">Status</th>
                  <th class="px-4 py-3 text-center">Opsi Approval</th>
                </tr>
              </thead>
              <tbody id="approveCutiTableBody" class="divide-y bg-white">
                <!-- Dynamic from database -->
              </tbody>
            </table>
          </div>
        </section>

        <!-- MODULE PROSES PAYROLL (Admin Only) -->
        <section id="tabProsesPayroll" class="workspace-tab hidden space-y-6">
          <div class="border-b border-slate-100 pb-4">
            <h3 class="text-lg font-bold text-slate-800">Sirkulasi Payroll Gaji</h3>
            <p class="text-xs text-slate-400">Hitung nominal akhir gaji bulanan berdasarkan rekaman keterlambatan.</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4">
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1">Pilih Bulan Penggajian</label>
              <input type="month" id="payrollMonth" class="border rounded-xl text-sm px-3 py-2 w-full text-slate-700">
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-500 mb-1">Metrik Default</label>
              <p class="text-xs text-slate-400 mt-2">Perhitungan otomatis menarik kalkulasi sanksi denda keterlambatan dari absensi terdaftar.</p>
            </div>
          </div>

          <div class="border rounded-2xl p-4 bg-slate-50 space-y-4">
            <h4 class="font-semibold text-xs text-slate-600">Form Input Manual (Insentif & Lembur)</h4>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <label class="block text-slate-500 mb-1">Pilih Penerima Gaji</label>
                <select id="payrollEmpId" class="w-full border rounded-lg p-2 bg-white text-xs">
                  <!-- Options generated -->
                </select>
              </div>
              <div>
                <label class="block text-slate-500 mb-1">Komisi Tambahan / Bonus (Rp)</label>
                <input type="number" id="payrollBonus" class="w-full border rounded-lg p-2 bg-white" placeholder="contoh: 250000">
              </div>
              <div>
                <label class="block text-slate-500 mb-1">Pendapatan Lembur (Rp)</label>
                <input type="number" id="payrollLembur" class="w-full border rounded-lg p-2 bg-white" placeholder="contoh: 150000">
              </div>
            </div>
            <button onclick="calculateAndSavePayroll()" class="bg-teal-600 hover:bg-teal-700 text-white font-medium text-xs px-4 py-2 rounded-xl transition">Hitung & Simpan Slip Gaji</button>
            <p id="payrollMessage" class="hidden text-xs text-slate-600"></p>
          </div>

          <div>
            <h4 class="text-sm font-semibold text-slate-700 mb-3">Histori Slip yang Telah Terbit</h4>
            <div class="overflow-x-auto border rounded-xl">
              <table class="w-full text-xs text-left">
                <thead class="bg-slate-50 text-slate-500 uppercase tracking-widest text-[9px] border-b">
                  <tr>
                    <th class="px-4 py-3">Invoice / Karyawan</th>
                    <th class="px-4 py-3">Bulan</th>
                    <th class="px-4 py-3 text-right">Potongan</th>
                    <th class="px-4 py-3 text-right">Bonus/Lembur</th>
                    <th class="px-4 py-3 text-right font-medium">Netto Diterima</th>
                    <th class="px-4 py-3 text-center">Tanggal Pembuatan</th>
                  </tr>
                </thead>
                <tbody id="payrollHistoryRows" class="divide-y bg-white">
                  <!-- Dynamic payroll history -->
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- MODULE LAPORAN & REKAP (Admin Only) -->
        <section id="tabLaporan" class="workspace-tab hidden space-y-6">
          <div class="border-b border-slate-100 pb-4">
            <h3 class="text-lg font-bold text-slate-800">Analisis Laporan Terpadu</h3>
            <p class="text-xs text-slate-400">Ringkasan statistik kehadiran, denda keterlambatan, dan penyaluran anggaran gaji.</p>
          </div>

          <!-- Laporan Tiles -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="border border-slate-100 bg-teal-50/20 rounded-2xl p-4 text-center">
              <p class="text-slate-400 text-xs font-medium uppercase tracking-wider">Total Jam Hadir (Hari)</p>
              <p id="repTotalAbsen" class="text-3xl font-bold font-mono text-teal-800 my-1">0</p>
              <p class="text-[10px] text-slate-400">Kalkulasi akumulasi absensi</p>
            </div>
            <div class="border border-slate-100 bg-rose-50/20 rounded-2xl p-4 text-center">
              <p class="text-slate-400 text-xs font-medium uppercase tracking-wider">Sanksi Keterlambatan</p>
              <p id="repDenda" class="text-2xl font-bold font-mono text-rose-800 my-1">Rp 0</p>
              <p class="text-[10px] text-slate-400">Akumulasi sanksi denda absensi</p>
            </div>
            <div class="border border-slate-100 bg-violet-50/20 rounded-2xl p-4 text-center">
              <p class="text-slate-400 text-xs font-medium uppercase tracking-wider">Anggaran Bersih Gaji</p>
              <p id="repAnggaran" class="text-2xl font-bold font-mono text-violet-800 my-1">Rp 0</p>
              <p class="text-[10px] text-slate-400">Penyaluran dana gaji bersih</p>
            </div>
          </div>

          <div class="space-y-4">
            <h4 class="text-sm font-semibold text-slate-700 border-b pb-2">1. Laporan Detil Cuti Karyawan</h4>
            <div class="overflow-x-auto border rounded-xl">
              <table class="w-full text-xs text-left">
                <thead class="bg-slate-50 text-slate-500 uppercase tracking-widest text-[9px] border-b">
                  <tr>
                    <th class="px-4 py-2.5">Karyawan</th>
                    <th class="px-4 py-2.5">Tanggal Cuti</th>
                    <th class="px-4 py-2.5">Alasan</th>
                    <th class="px-4 py-2.5 text-center">Status</th>
                  </tr>
                </thead>
                <tbody id="repCutiRows" class="divide-y text-slate-600 bg-white">
                  <!-- Dynamic report leaves -->
                </tbody>
              </table>
            </div>

            <h4 class="text-sm font-semibold text-slate-700 border-b pb-2 pt-4">2. Rekap Seluruh Kehadiran Hari</h4>
            <div class="overflow-x-auto border rounded-xl">
              <table class="w-full text-xs text-left">
                <thead class="bg-slate-50 text-slate-500 uppercase tracking-widest text-[9px] border-b">
                  <tr>
                    <th class="px-4 py-2.5">Nama</th>
                    <th class="px-4 py-2.5">Hari / Tanggal</th>
                    <th class="px-4 py-2.5 text-center">Masuk / Pulang</th>
                    <th class="px-4 py-2.5">Keterlambatan (Mnt)</th>
                    <th class="px-4 py-2.5 text-right">Potongan</th>
                  </tr>
                </thead>
                <tbody id="repAbsenRows" class="divide-y text-slate-600 bg-white">
                  <!-- Dynamic report attendance -->
                </tbody>
              </table>
            </div>
          </div>
        </section>

      </main>
    </div>
  </div>

  <script>
    // Penampung State Global
    let currentUser = null;
    let employees = [];
    let schedules = [];
    let leaves = [];
    let payrolls = [];
    let attendanceList = [];
    let todayAttendance = null;
    let lastQueryTime = new Date();

    // Memuat data awal satupun
    window.onload = function() {
      // Inisialisasi Jam Web
      setInterval(updateClockSim, 1000);
      document.getElementById('payrollMonth').value = new Date().toISOString().substring(0, 7);
    };

    function updateClockSim() {
      const now = new Date();
      document.getElementById('liveClock').innerText = now.toTimeString().split(' ')[0];
      const indOption = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
      document.getElementById('liveDate').innerText = now.toLocaleDateString('id-ID', indOption);
    }

    // Pemanggilan Asynchronous Apps Script
    function executeGas(funcName, params, successCallback, failCallback) {
      if (typeof google !== 'undefined' && google.script && google.script.run) {
        let runner = google.script.run;
        if (successCallback) runner = runner.withSuccessHandler(successCallback);
        if (failCallback) runner = runner.withFailureHandler(failCallback);
        
        if (params !== undefined) {
          runner[funcName](params);
        } else {
          runner[funcName]();
        }
      } else {
        console.warn("Sedang berjalan di luar lingkungan Google Apps Script.");
      }
    }

    // Autentikasi Login (Bandingkan Email)
    function handleLogin() {
      const email = document.getElementById('loginEmail').value.trim();
      const loginBtn = document.getElementById('loginBtn');
      const errorMsg = document.getElementById('loginError');
      
      if(!email) {
        showError("Masukan alamat email terlebih dahulu.");
        return;
      }
      
      loginBtn.disabled = true;
      loginBtn.innerText = "Memverifikasi...";
      errorMsg.classList.add('hidden');

      // Panggil Backend Kode.gs
      executeGas("loginUser", email, function(response) {
        loginBtn.disabled = false;
        loginBtn.innerText = "Login Portal";

        if(response.success) {
          currentUser = response.user;
          setupUserEnvironment();
        } else {
          showError("Karyawan tidak terdaftar pada sheet KARYAWAN.");
        }
      }, function(e) {
        loginBtn.disabled = false;
        loginBtn.innerText = "Login Portal";
        showError("Koneksi gagal ke Apps Script: " + e.toString());
      });
    }

    function showError(msg) {
      const errorMsg = document.getElementById('loginError');
      errorMsg.innerText = msg;
      errorMsg.classList.remove('hidden');
    }

    // Setup Tampilan Setelah Berhasil Login
    function setupUserEnvironment() {
      document.getElementById('loginSec').classList.add('hidden');
      document.getElementById('mainSec').classList.remove('hidden');
      document.getElementById('userInfo').classList.remove('hidden');
      
      document.getElementById('userNameDisplay').innerText = currentUser['Nama'];
      document.getElementById('userRoleBadge').innerText = currentUser['Role'];
      document.getElementById('userRoleBadge').className = currentUser['Role'] === 'Admin' 
        ? "text-[10px] uppercase tracking-wider font-semibold bg-rose-100 text-rose-800 px-2 py-0.5 rounded-full inline-block mb-1"
        : "text-[10px] uppercase tracking-wider font-semibold bg-teal-100 text-teal-800 px-2 py-0.5 rounded-full inline-block mb-1";

      if(currentUser['Role'] === 'Admin') {
        document.getElementById('adminMenu').classList.remove('hidden');
      } else {
        document.getElementById('adminMenu').classList.add('hidden');
      }

      refreshAllData();
      switchTab('tabAbsen');
    }

    function handleLogout() {
      currentUser = null;
      document.getElementById('loginSec').classList.remove('hidden');
      document.getElementById('mainSec').classList.add('hidden');
      document.getElementById('userInfo').classList.add('hidden');
      document.getElementById('loginEmail').value = "";
    }

    // Refresh Sinkronisasi semua sheet
    function refreshAllData() {
      executeGas("getSchedules", undefined, function(res) {
        schedules = res;
        renderSchedules();
      });

      executeGas("getLeaves", undefined, function(res) {
        leaves = res;
        renderLeaves();
      });

      executeGas("getTodayAttendance", currentUser['ID'].toString(), function(res) {
        todayAttendance = res;
        renderTodayAttendance();
      });

      executeGas("getPayrolls", undefined, function(res) {
        payrolls = res;
        renderPayrolls();
      });

      if(currentUser['Role'] === 'Admin') {
        executeGas("getEmployees", undefined, function(res) {
          employees = res;
          renderEmployees();
          populatePayrollSelectors();
        });
        
        executeGas("getReportsSummary", undefined, function(res) {
          renderReports(res);
        });
      }
    }

    // Switch Tab Panel
    function switchTab(tabId) {
      document.querySelectorAll('.workspace-tab').forEach(tab => {
        tab.classList.add('hidden');
      });
      document.getElementById(tabId).classList.remove('hidden');

      document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('text-teal-600', 'bg-teal-50');
        btn.classList.add('text-slate-600');
      });
      const activeBtn = document.getElementById('btn-' + tabId);
      if (activeBtn) {
        activeBtn.classList.add('text-teal-600', 'bg-teal-50');
        activeBtn.classList.remove('text-slate-600');
      }
    }

    // ----------------------------------------------------
    // TAB ABSENSI SCRIPT
    // ----------------------------------------------------
    function renderTodayAttendance() {
      const bIn = document.getElementById('btnClockIn');
      const bOut = document.getElementById('btnClockOut');
      const boxLog = document.getElementById('absenBadge');
      
      const logIn = document.getElementById('logClockIn');
      const logOut = document.getElementById('logClockOut');
      const logStatus = document.getElementById('logStatus');
      const logPot = document.getElementById('logPotongan');

      if (!todayAttendance) {
        bIn.disabled = false;
        bOut.disabled = true;
        boxLog.innerHTML = \`<span class="bg-amber-100 text-amber-800 text-xs font-semibold px-3 py-1 rounded-full border border-amber-200">❌ Belum Absen</span>\`;
        
        logIn.innerText = "-";
        logOut.innerText = "-";
        logStatus.innerText = "Belum Melakukan Absensi Hari Ini";
        logStatus.className = "font-bold text-slate-500";
        logPot.innerText = "Rp 0";
      } else {
        const inVal = todayAttendance['Jam Masuk'] || '-';
        const outVal = todayAttendance['Jam Pulang'] || '-';
        
        logIn.innerText = inVal;
        logOut.innerText = outVal;
        logStatus.innerText = todayAttendance['Status'];
        
        const pot = parseFloat(todayAttendance['Potongan Terlambat'] || 0);
        logPot.innerText = "Rp " + pot.toLocaleString('id-ID');

        if (todayAttendance['Status'] === 'Terlambat') {
          logStatus.className = "font-bold text-rose-600";
        } else if (todayAttendance['Status'] === 'Cuti') {
          logStatus.className = "font-bold text-violet-600";
        } else {
          logStatus.className = "font-bold text-emerald-600";
        }

        if (outVal === '-') {
          // Sudah clock in tapi belum pulg
          bIn.disabled = true;
          bOut.disabled = false;
          boxLog.innerHTML = \`<span class="bg-emerald-100 text-emerald-800 text-xs font-semibold px-3 py-1 rounded-full border border-emerald-200">🟢 Sedang Bekerja</span>\`;
        } else {
          // Lengkap
          bIn.disabled = true;
          bOut.disabled = true;
          boxLog.innerHTML = \`<span class="bg-blue-100 text-blue-800 text-xs font-semibold px-3 py-1 rounded-full border border-blue-200">✅ Selesai Menghadiri</span>\`;
        }
      }
    }

    function clockInAction() {
      const bIn = document.getElementById('btnClockIn');
      bIn.disabled = true;
      executeGas("doClockIn", currentUser['ID'].toString(), function(res) {
        if(res.success) {
          refreshAllData();
        } else {
          alert(res.message);
          bIn.disabled = false;
        }
      });
    }

    function clockOutAction() {
      const bOut = document.getElementById('btnClockOut');
      bOut.disabled = true;
      executeGas("doClockOut", currentUser['ID'].toString(), function(res) {
        if(res.success) {
          refreshAllData();
        } else {
          alert(res.message);
          bOut.disabled = false;
        }
      });
    }

    // ----------------------------------------------------
    // TAB CUTI SCRIPT
    // ----------------------------------------------------
    function submitLeaveAction() {
      const tglStart = document.getElementById('cutiMulai').value;
      const tglEnd = document.getElementById('cutiSelesai').value;
      const realAlasan = document.getElementById('cutiAlasan').value.trim();

      if(!tglStart || !tglEnd || !realAlasan) {
        alert("Semua isian cuti wajib diisi!");
        return;
      }

      executeGas("submitLeave", {
        empId: currentUser['ID'].toString(),
        start: tglStart,
        end: tglEnd,
        alasan: realAlasan
      }, function(res) {
        if (res.success) {
          document.getElementById('cutiMulai').value = '';
          document.getElementById('cutiSelesai').value = '';
          document.getElementById('cutiAlasan').value = '';
          alert("Pengajuan cuti berhasil didaftarkan.");
          refreshAllData();
        }
      });
    }

    function renderLeaves() {
      const myLeaves = leaves.filter(l => l['Karyawan ID'].toString() === currentUser['ID'].toString());
      const body = document.getElementById('historiCutiRow');
      body.innerHTML = "";
      
      if(myLeaves.length === 0) {
        body.innerHTML = \`<tr><td colspan="5" class="text-center p-4 text-slate-400">Belum ada pengajuan cuti</td></tr>\`;
        return;
      }

      myLeaves.forEach(l => {
        let badge = \`<span class="bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-medium">Pending</span>\`;
        if (l['Status'] === 'Approved') badge = \`<span class="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-medium">Approved</span>\`;
        if (l['Status'] === 'Rejected') badge = \`<span class="bg-rose-100 text-rose-800 px-2 py-0.5 rounded-full font-medium">Rejected</span>\`;

        body.innerHTML += \`
          <tr class="hover:bg-slate-50">
            <td class="px-4 py-2 font-mono font-bold">\${l['Ref ID'] || l['ID']}</td>
            <td class="px-4 py-2">\${formatIdDate(l['Tanggal Mulai'])}</td>
            <td class="px-4 py-2">\${formatIdDate(l['Tanggal Selesai'])}</td>
            <td class="px-4 py-2 text-slate-500">\${l['Alasan']}</td>
            <td class="px-4 py-2 text-center">\${badge}</td>
          </tr>
        \`;
      });
    }

    function formatIdDate(dt) {
      if(!dt) return '-';
      const d = new Date(dt);
      if (isNaN(d.getTime())) return dt.toString();
      return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    }

    // ----------------------------------------------------
    // TAB PAYROLL DATA SCRIPT
    // ----------------------------------------------------
    function renderPayrolls() {
      const myGaji = payrolls.find(p => p['Karyawan ID'].toString() === currentUser['ID'].toString());
      const nonSlip = document.getElementById('noSlipAlert');
      const box = document.getElementById('slipKaryawanBox');

      if (!myGaji) {
        nonSlip.classList.remove('hidden');
        box.classList.add('hidden');
      } else {
        nonSlip.classList.add('hidden');
        box.classList.remove('hidden');

        document.getElementById('slipKaryawanName').innerText = myGaji['Nama'];
        document.getElementById('slipKaryawanJabatan').innerText = "Karyawan ID: " + myGaji['Karyawan ID'];
        document.getElementById('slipKaryawanInv').innerText = myGaji['Invoice ID'] || myGaji['ID'] || 'PAY-SLIP';
        document.getElementById('slipKaryawanBulan').innerText = "Periode Bulan: " + myGaji['Bulan'];

        document.getElementById('slipGajiPokok').innerText = "Rp " + parseFloat(myGaji['Gaji Pokok'] || 0).toLocaleString('id-ID');
        document.getElementById('slipTunjangan').innerText = "Rp " + parseFloat(myGaji['Tunjangan Jabatan'] || 0).toLocaleString('id-ID');
        document.getElementById('slipTransport').innerText = "Rp " + parseFloat(myGaji['Uang Transport'] || 0).toLocaleString('id-ID');
        document.getElementById('slipMakan').innerText = "Rp " + parseFloat(myGaji['Uang Makan'] || 0).toLocaleString('id-ID');
        document.getElementById('slipLembur').innerText = "Rp " + parseFloat(myGaji['Uang Lembur'] || 0).toLocaleString('id-ID');
        document.getElementById('slipBonus').innerText = "Rp " + parseFloat(myGaji['Bonus'] || 0).toLocaleString('id-ID');
        
        const lateDed = parseFloat(myGaji['Potongan Terlambat'] || 0);
        document.getElementById('slipDeduction').innerText = "- Rp " + lateDed.toLocaleString('id-ID');
        
        const total = parseFloat(myGaji['Total Gaji'] || myGaji['Total Diterima'] || 0);
        document.getElementById('slipNetto').innerText = "Rp " + total.toLocaleString('id-ID');
      }
    }

    // ----------------------------------------------------
    // ADMIN: CRUD KARYAWAN SCRIPT
    // ----------------------------------------------------
    function renderEmployees() {
      const body = document.getElementById('employeesTableBody');
      body.innerHTML = "";

      employees.forEach(e => {
        body.innerHTML += \`
          <tr class="hover:bg-slate-50">
            <td class="px-4 py-3"><span class="font-mono text-slate-400 font-bold">\${e['ID']}</span><br><strong class="text-slate-750">\${e['Nama']}</strong></td>
            <td class="px-4 py-3 text-slate-500">\${e['Email']}</td>
            <td class="px-4 py-3 font-medium text-slate-700">\${e['Jabatan']}</td>
            <td class="px-4 py-3 text-right font-mono font-medium">Rp \${parseFloat(e['Gaji Pokok'] || 0).toLocaleString('id-ID')}</td>
            <td class="px-4 py-3"><span class="\${e['Role'] === 'Admin' ? 'bg-rose-100 text-rose-800' : 'bg-teal-100 text-teal-800'} px-2 py-0.5 rounded text-[10px] font-bold">\${e['Role']}</span></td>
            <td class="px-4 py-3 text-center flex items-center justify-center gap-2">
              <button onclick='editEmpAct(\${JSON.stringify(e)})' class="bg-amber-100 text-amber-800 px-2 py-1 rounded hover:bg-amber-200 text-[11px] font-semibold transition">Edit</button>
              <button onclick='deleteEmpAct("\${e['ID']}")' class="bg-rose-100 text-rose-800 px-2 py-1 rounded hover:bg-rose-200 text-[11px] font-semibold transition text-rose-600">Del</button>
            </td>
          </tr>
        \`;
      });
    }

    function openAddEmpModel() {
      document.getElementById('addEmpBox').classList.remove('hidden');
      document.getElementById('empFormTitle').innerText = "Tambah Karyawan Baru";
      document.getElementById('empFormId').value = "";
      
      document.getElementById('empFormNama').value = "";
      document.getElementById('empFormEmail').value = "";
      document.getElementById('empFormJabatan').value = "";
      document.getElementById('empFormRole').value = "User";
      document.getElementById('empFormGaji').value = "";
      document.getElementById('empFormTunjangan').value = "";
      document.getElementById('empFormTransport').value = "";
      document.getElementById('empFormMakan').value = "";
    }

    function closeAddEmpBox() {
      document.getElementById('addEmpBox').classList.add('hidden');
    }

    function editEmpAct(e) {
      document.getElementById('addEmpBox').classList.remove('hidden');
      document.getElementById('empFormTitle').innerText = "Ubah Rincian: " + e['Nama'];
      
      document.getElementById('empFormId').value = e['ID'];
      document.getElementById('empFormNama').value = e['Nama'];
      document.getElementById('empFormEmail').value = e['Email'];
      document.getElementById('empFormJabatan').value = e['Jabatan'];
      document.getElementById('empFormRole').value = e['Role'] || 'User';
      document.getElementById('empFormGaji').value = e['Gaji Pokok'] || 0;
      document.getElementById('empFormTunjangan').value = e['Tunjangan Jabatan'] || 0;
      document.getElementById('empFormTransport').value = e['Uang Transport'] || 0;
      document.getElementById('empFormMakan').value = e['Uang Makan'] || 0;
    }

    function submitEmployee() {
      const eId = document.getElementById('empFormId').value;
      const data = {
        id: eId,
        nama: document.getElementById('empFormNama').value.trim(),
        email: document.getElementById('empFormEmail').value.trim(),
        jabatan: document.getElementById('empFormJabatan').value.trim(),
        role: document.getElementById('empFormRole').value,
        gajiPokok: parseFloat(document.getElementById('empFormGaji').value || 0),
        tunjanganJabatan: parseFloat(document.getElementById('empFormTunjangan').value || 0),
        uangTransport: parseFloat(document.getElementById('empFormTransport').value || 0),
        uangMakan: parseFloat(document.getElementById('empFormMakan').value || 0)
      };

      if(!data.nama || !data.email || !data.jabatan) {
        alert("Nama, Email, dan Jabatan adalah kolom wajib!");
        return;
      }

      if (eId) {
        executeGas("processUpdateEmployee", data, function(res) {
          if (res.success) {
            closeAddEmpBox();
            alert("Database karyawan diupdate.");
            refreshAllData();
          }
        });
      } else {
        executeGas("processAddEmployee", data, function(res) {
          if(res.success) {
            closeAddEmpBox();
            alert("Karyawan baru terdaftar.");
            refreshAllData();
          }
        });
      }
    }

    function deleteEmpAct(id) {
      if(confirm("Apakah Anda yakin ingin menghapus data karyawan silang ID ini?")) {
        executeGas("processDeleteEmployee", id, function(res) {
          if(res.success) {
            alert("Karyawan berhasil terhapus.");
            refreshAllData();
          }
        });
      }
    }

    // ----------------------------------------------------
    // ADMIN: JADWAL KERJA SCRIPT
    // ----------------------------------------------------
    function renderSchedules() {
      const body = document.getElementById('jadwalRows');
      body.innerHTML = "";
      
      schedules.forEach((s, idx) => {
        const isLiburChecked = s['Is Libur'] === 'YA' ? 'checked' : '';
        body.innerHTML += \`
          <tr class="hover:bg-slate-50">
            <td class="px-4 py-2 font-semibold">\${s['Hari']}</td>
            <td class="px-4 py-2">
              <input type="checkbox" id="schedLibur-\${idx}" \${isLiburChecked} class="accent-teal-600"> Libur
            </td>
            <td class="px-4 py-2">
              <input type="text" id="schedMasuk-\${idx}" value="\${s['Jam Masuk'] || '08:00'}" class="border rounded px-2 py-0.5 w-16 text-center">
            </td>
            <td class="px-4 py-2">
              <input type="text" id="schedPulang-\${idx}" value="\${s['Jam Pulang'] || '17:00'}" class="border rounded px-2 py-0.5 w-16 text-center">
            </td>
            <td class="px-4 py-2">
              <input type="number" id="schedTol-\${idx}" value="\${s['Toleransi (Menit)'] || s['toleransiMenit'] || 15}" class="border rounded px-2 py-0.5 w-14 text-center">
            </td>
            <td class="px-4 py-2">
              <input type="number" id="schedPot-\${idx}" value="\${s['Potongan Per Menit'] || s['potonganPerMenit'] || 5000}" class="border rounded px-2 py-0.5 w-24 text-center">
            </td>
          </tr>
        \`;
      });
    }

    function saveSchedulesAction() {
      const payload = [];
      schedules.forEach((s, idx) => {
        payload.push({
          hari: s['Hari'],
          isLibur: document.getElementById('schedLibur-' + idx).checked ? 'YA' : 'TIDAK',
          jamMasuk: document.getElementById('schedMasuk-' + idx).value,
          jamPulang: document.getElementById('schedPulang-' + idx).value,
          toleransiMenit: parseInt(document.getElementById('schedTol-' + idx).value || 0),
          potonganPerMenit: parseFloat(document.getElementById('schedPot-' + idx).value || 0)
        });
      });

      executeGas("updateSchedules", payload, function(res) {
        if(res.success) {
          const alertBox = document.getElementById('scheduleAlert');
          alertBox.classList.remove('hidden');
          setTimeout(() => alertBox.classList.add('hidden'), 3500);
          refreshAllData();
        }
      });
    }

    // ----------------------------------------------------
    // ADMIN: APPROVAL CUTI SCRIPT
    // ----------------------------------------------------
    function renderLeavesApproval() {
      const body = document.getElementById('approveCutiTableBody');
      body.innerHTML = "";
      
      const pLeaves = leaves.filter(l => l['Status'] === 'Pending');
      if (pLeaves.length === 0) {
        body.innerHTML = \`<tr><td colspan="5" class="text-center p-4 text-slate-400">Tidak ada pengajuan cuti tertunda (Pending)</td></tr>\`;
        return;
      }

      pLeaves.forEach(l => {
        body.innerHTML += \`
          <tr class="hover:bg-slate-50 text-xs">
            <td class="px-4 py-3"><strong>\${l['Nama']}</strong><br><span class="text-slate-400">\${l['Karyawan ID']}</span></td>
            <td class="px-4 py-3">\${formatIdDate(l['Tanggal Mulai'])} s/d <br>\${formatIdDate(l['Tanggal Selesai'])}</td>
            <td class="px-4 py-3 text-slate-500">\${l['Alasan']}</td>
            <td class="px-4 py-3 text-center"><span class="bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full font-bold">Pending</span></td>
            <td class="px-4 py-3 text-center flex items-center justify-center gap-2">
              <button onclick="approveCutiAct('\${l['Ref ID'] || l['ID']}', 'Approved')" class="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded-lg text-[10px] font-bold transition">Setuju</button>
              <button onclick="approveCutiAct('\${l['Ref ID'] || l['ID']}', 'Rejected')" class="bg-rose-50 hover:bg-rose-100 text-rose-600 px-2.5 py-1 rounded-lg text-[10px] font-bold transition">Tolak</button>
            </td>
          </tr>
        \`;
      });
    }

    function approveCutiAct(id, status) {
      if(confirm("Apakah Anda yakin memproses status menjadi " + status + "?")) {
        executeGas("updateLeaveStatus", { leaveId: id, status: status }, function(res) {
          if(res.success) {
            alert("Status persetujuan diperbarui.");
            refreshAllData();
          }
        });
      }
    }

    // ----------------------------------------------------
    // ADMIN: PROSES PAYROLL SCRIPT
    // ----------------------------------------------------
    function populatePayrollSelectors() {
      const select = document.getElementById('payrollEmpId');
      select.innerHTML = "";
      employees.forEach(e => {
        select.innerHTML += \`<option value="\${e['ID']}">EMP - \${e['Nama']} (\${e['Jabatan']})</option>\`;
      });
    }

    function calculateAndSavePayroll() {
      const month = document.getElementById('payrollMonth').value;
      const empId = document.getElementById('payrollEmpId').value;
      const bonus = parseFloat(document.getElementById('payrollBonus').value || 0);
      const lembur = parseFloat(document.getElementById('payrollLembur').value || 0);

      if(!month || !empId) {
        alert("Bulan penggajian dan karyawan wajib dipilih!");
        return;
      }

      executeGas("processAddPayroll", {
        karyawanId: empId,
        bulan: month,
        uangLembur: lembur,
        bonus: bonus
      }, function(res) {
        if(res.success) {
          document.getElementById('payrollBonus').value = "";
          document.getElementById('payrollLembur').value = "";
          
          const msg = document.getElementById('payrollMessage');
          msg.innerText = "Slip gaji berhasil disimpan dengan total bersih Rp " + res.total.toLocaleString('id-ID');
          msg.classList.remove('hidden');
          setTimeout(() => msg.classList.add('hidden'), 5000);
          
          refreshAllData();
        }
      });
    }

    function renderPayrollsList() {
      const body = document.getElementById('payrollHistoryRows');
      body.innerHTML = "";
      
      if(payrolls.length === 0) {
        body.innerHTML = \`<tr><td colspan="6" class="text-center p-4 text-slate-400">Belum ada slip gaji terbit</td></tr>\`;
        return;
      }

      payrolls.forEach(p => {
        const bonusLembur = parseFloat(p['Bonus'] || 0) + parseFloat(p['Uang Lembur'] || 0);
        body.innerHTML += \`
          <tr class="hover:bg-slate-50 text-xs">
            <td class="px-4 py-3"><span class="font-mono text-slate-400 font-bold">\${p['Invoice ID'] || p['ID']}</span><br><strong>\${p['Nama']}</strong></td>
            <td class="px-4 py-3 text-slate-500 text-center font-semibold">\${p['Bulan']}</td>
            <td class="px-4 py-3 text-right text-rose-600 font-medium">- Rp \${parseFloat(p['Potongan Terlambat'] || 0).toLocaleString('id-ID')}</td>
            <td class="px-4 py-3 text-right text-emerald-600 font-medium">+ Rp \${bonusLembur.toLocaleString('id-ID')}</td>
            <td class="px-4 py-3 text-right font-bold text-teal-700 font-mono">Rp \${parseFloat(p['Total Gaji'] || 0).toLocaleString('id-ID')}</td>
            <td class="px-4 py-3 text-slate-405 text-center">\${formatIdDate(p['Tanggal Pembuatan'])}</td>
          </tr>
        \`;
      });
    }

    // ----------------------------------------------------
    // ADMIN: LAPORAN SCRIPT
    // ----------------------------------------------------
    function renderReports(summary) {
      document.getElementById('repTotalAbsen').innerText = summary.totalAbsensi;
      
      let totDenda = 0;
      summary.absensis.forEach(a => {
        totDenda += parseFloat(a['Potongan Terlambat'] || 0);
      });
      document.getElementById('repDenda').innerText = "Rp " + totDenda.toLocaleString('id-ID');

      let totGaji = 0;
      summary.payrolls.forEach(p => {
        totGaji += parseFloat(p['Total Gaji'] || p['Total Diterima'] || 0);
      });
      document.getElementById('repAnggaran').innerText = "Rp " + totGaji.toLocaleString('id-ID');

      // Leaves Recap
      const leavesBody = document.getElementById('repCutiRows');
      leavesBody.innerHTML = "";
      if (summary.cutis.length === 0) {
        leavesBody.innerHTML = \`<tr><td colspan="4" class="text-center p-3 text-slate-400">Tidak ada rekam sejarah cuti</td></tr>\`;
      } else {
        summary.cutis.forEach(l => {
          let badge = \`<span class="bg-amber-100 text-amber-800 px-2 rounded">Pending</span>\`;
          if (l['Status'] === 'Approved') badge = \`<span class="bg-emerald-100 text-emerald-800 px-2 rounded">Approved</span>\`;
          if (l['Status'] === 'Rejected') badge = \`<span class="bg-rose-100 text-rose-800 px-2 rounded">Rejected</span>\`;

          leavesBody.innerHTML += \`
            <tr class="hover:bg-slate-50">
              <td class="px-4 py-2 font-semibold">\${l['Nama']}</td>
              <td class="px-4 py-2">\${formatIdDate(l['Tanggal Mulai'])} s/d \${formatIdDate(l['Tanggal Selesai'])}</td>
              <td class="px-4 py-2 text-slate-500">\${l['Alasan']}</td>
              <td class="px-4 py-2 text-center">\${badge}</td>
            </tr>
          \`;
        });
      }

      // Attendances Recap
      const absRows = document.getElementById('repAbsenRows');
      absRows.innerHTML = "";
      if (summary.absensis.length === 0) {
        absRows.innerHTML = \`<tr><td colspan="5" class="text-center p-3 text-slate-400">Belum ada daftar kehadiran terekam</td></tr>\`;
      } else {
        summary.absensis.forEach(a => {
          let stBad = "";
          if (a['Status'] === 'Terlambat') stBad = \`<span class="text-rose-600 font-bold">Terlambat</span>\`;
          else if(a['Status'] === 'Cuti') stBad = \`<span class="text-violet-600 font-bold">Cuti</span>\`;
          else stBad = \`<span class="text-emerald-600 font-semibold">Tepat Waktu</span>\`;

          absRows.innerHTML += \`
            <tr class="hover:bg-slate-50 text-xs">
              <td class="px-4 py-2 font-medium text-slate-700">\${a['Nama']}</td>
              <td class="px-4 py-2">\${formatIdDate(a['Tanggal'])}</td>
              <td class="px-4 py-2 text-center font-mono">\${a['Jam Masuk']} / \${a['Jam Pulang']}</td>
              <td class="px-4 py-2 font-mono text-center font-semibold text-slate-500">\${a['Terlambat (Menit)'] || a['terlambatMenit'] || 0} mnt</td>
              <td class="px-4 py-2 text-right font-mono font-medium text-rose-600">Rp \${parseFloat(a['Potongan Terlambat'] || 0).toLocaleString('id-ID')}</td>
            </tr>
          \`;
        });
      }
    }

    // Helper panggil dinamis
    function renderLeaves() {
      renderLeavesApproval();
      renderLeaves();
    }
  </script>
</body>
</html>
`;
export const HOW_TO_USE_GAS = `### Rekomendasi Setup Google Apps Script & Google Sheets

Berikut adalah panduan sederhana untuk memasang kode di atas langsung pada Workspace Anda:

1. **Buat Google Spreadsheet Baru**:
   - Buat file spreadsheet baru di [Google Sheets](https://sheets.google.com).
   - Namai spreadsheet tersebut, misalnya **"Database HRM Karyawan"**.
   - Catat: Anda tidak perlu membuat sheet-sheet baru secara manual. Sistem backend yang kami rancang pada \`initDatabase\` akan membuat lembar kerja (\`KARYAWAN\`, \`JADWAL\`, \`ABSENSI\`, \`CUTI\`, dan \`PAYROLL\`) berserta struturnya secara otomatis saat pertama kali dijalankan!

2. **Atur Apps Script Editor**:
   - Di spreadsheet yang baru, klik menu **Exstension (Ekstensi)** -> **Apps Script**.
   - Ganti nama proyek Apps Script menjadi **"Portal Aplikasi HRM"**.

3. **Salin Source Code**:
   - Ganti semua isi file bawaan \`Code.gs\` (\`Kode.gs\`) dengan teks penuh dari tab **Kode.gs**.
   - Buat file HTML baru dengan nama **Index** (klik ikon \`+\` di sebelah kiri editor -> pilih **HTML** -> beri nama \`Index\`).
   - Salin semua isi file dari tab **Index.html** ke dalam file \`Index.html\` di Apps Script tersebut.

4. **Inisialisasi Database**:
   - Di file editor \`Kode.gs\`, pilih fungsi bernama \`initDatabase\` pada menu dropdown atas.
   - Klik tombol **Run (Jalankan)**.
   - Apps Script akan meminta izin otorisasi akses spreadsheet. Izinkan akses tersebut.
   - Periksa spreadsheet Anda, semua tabel database fundamental kini telah terbentuk sepenuhnya berikut seed data awal untuk akun uji coba!

5. **Deploy sebagai Web App**:
   - Klik tombol **Deploy (Terapkan)** di kanan atas -> Pilih **New Deployment (Penerapan Baru)**.
   - Klik ikon gerigi (Configuration type) -> Pilih **Web app (Aplikasi Web)**.
   - Atur entri konfigurasi:
     - *Execute as*: **Me (Saya)** (email pemilik spreadsheet).
     - *Who has access*: **Anyone (Siapa saja)**.
   - Klik **Deploy**. Salin tautan (URL) Web App yang diberikan untuk diakses oleh tim Anda!
`;
