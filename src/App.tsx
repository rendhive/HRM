import React, { useState, useEffect } from 'react';
import PRDViewer from './components/PRDViewer';
import CodeViewer from './components/CodeViewer';
import SheetsGrid from './components/SheetsGrid';
import { getDB, saveDB, resetDB, api, getDayName } from './utils/dbSimulator';
import { Karyawan, JadwalKerja, Absensi, Cuti, Payroll, GASHRMDatabase } from './types';
import { 
  Users, 
  Clock, 
  FileText, 
  CheckCircle, 
  DollarSign, 
  LineChart, 
  Settings, 
  Database, 
  ChevronRight, 
  Plus, 
  Edit2, 
  Trash2, 
  RefreshCw, 
  LogOut, 
  Briefcase, 
  Calendar,
  AlertCircle,
  HelpCircle,
  Clock3,
  TrendingUp,
  Receipt
} from 'lucide-react';

export default function App() {
  // Master navigation tabs
  const [activeMasterTab, setActiveMasterTab] = useState<'SIMULATOR' | 'PRD' | 'CODE' | 'SHEETS'>('SIMULATOR');
  
  // Database State, synced with localStorage
  const [database, setDatabase] = useState<GASHRMDatabase>(getDB());
  
  // Simulation Clock Settings (Enables time travel testing!)
  const [currentSimTime, setCurrentSimTime] = useState<Date>(new Date('2026-06-08T07:55:00')); // Monday morning
  const [isClockRunning, setIsClockRunning] = useState<boolean>(true);

  // Authenticated user in the simulator
  const [simUser, setSimUser] = useState<Karyawan | null>(null);
  const [loginEmailInput, setLoginEmailInput] = useState<string>('');
  const [loginError, setLoginError] = useState<string>('');

  // Simulator Section sub-tab
  const [simSubTab, setSimSubTab] = useState<'ABSENSI' | 'CUTI' | 'PAYSLIP' | 'KELOLA_KARYAWAN' | 'ATUR_JADWAL' | 'APPROVE_CUTI' | 'PROSES_PAYROLL' | 'LAPORAN'>('ABSENSI');

  // Interactive Form States
  // 1. Core Employee Form [Add / Edit]
  const [isEmployeeFormOpen, setIsEmployeeFormOpen] = useState<boolean>(false);
  const [employeeFormId, setEmployeeFormId] = useState<string>(''); // For update checking
  const [employeeFormNama, setEmployeeFormNama] = useState<string>('');
  const [employeeFormEmail, setEmployeeFormEmail] = useState<string>('');
  const [employeeFormJabatan, setEmployeeFormJabatan] = useState<string>('');
  const [employeeFormRole, setEmployeeFormRole] = useState<'Admin' | 'User'>('User');
  const [employeeFormGaji, setEmployeeFormGaji] = useState<number>(600000);
  const [employeeFormTunjangan, setEmployeeFormTunjangan] = useState<number>(500000);
  const [employeeFormTransport, setEmployeeFormTransport] = useState<number>(400000);
  const [employeeFormMakan, setEmployeeFormMakan] = useState<number>(400000);

  // 2. Leave Request Form
  const [leaveStartInput, setLeaveStartInput] = useState<string>('');
  const [leaveEndInput, setLeaveEndInput] = useState<string>('');
  const [leaveAlasanInput, setLeaveAlasanInput] = useState<string>('');

  // 3. Payroll Calculation Form
  const [payrollMonthSelect, setPayrollMonthSelect] = useState<string>('2026-06');
  const [payrollEmpSelect, setPayrollEmpSelect] = useState<string>('');
  const [payrollBonusInput, setPayrollBonusInput] = useState<number>(0);
  const [payrollLemburInput, setPayrollLemburInput] = useState<number>(0);
  const [payrollMessage, setPayrollMessage] = useState<string>('');

  // Auto Tick Simulated Clock
  useEffect(() => {
    let interval: any = null;
    if (isClockRunning) {
      interval = setInterval(() => {
        setCurrentSimTime(prev => new Date(prev.getTime() + 1000)); // Tick 1 second
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isClockRunning]);

  // Sync state when DB updates
  const syncWithDisk = () => {
    setDatabase(getDB());
  };

  const handleResetDB = () => {
    if (confirm('Apakah Anda ingin mereset seluruh database simulator ke data bawaan awal (seed)?')) {
      const fresh = resetDB();
      setDatabase(fresh);
      alert('Database berhasil di-reset.');
      // Logout in simulator if active to prevent invalid session
      setSimUser(null);
    }
  };

  // 1-Click Login Helper
  const handleQuickLogin = (email: string) => {
    const res = api.loginUser(email);
    if (res.success && res.user) {
      setSimUser(res.user);
      setLoginError('');
      setSimSubTab('ABSENSI');
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmailInput.trim()) {
      setLoginError('Ketik alamat email terlebih dahulu.');
      return;
    }
    const res = api.loginUser(loginEmailInput);
    if (res.success && res.user) {
      setSimUser(res.user);
      setLoginError('');
      setSimSubTab('ABSENSI');
    } else {
      setLoginError(res.message || 'Gagal login.');
    }
  };

  const handleLogout = () => {
    setSimUser(null);
    setLoginEmailInput('');
  };

  // Clock Actions
  const handleClockIn = () => {
    if (!simUser) return;
    const res = api.doClockIn(simUser.id, currentSimTime);
    if (res.success) {
      syncWithDisk();
    } else {
      alert(res.message);
    }
  };

  const handleClockOut = () => {
    if (!simUser) return;
    const res = api.doClockOut(simUser.id, currentSimTime);
    if (res.success) {
      syncWithDisk();
    } else {
      alert(res.message);
    }
  };

  // Employee CRUD submissions
  const handleOpenAddEmployee = () => {
    setIsEmployeeFormOpen(true);
    setEmployeeFormId('');
    setEmployeeFormNama('');
    setEmployeeFormEmail('');
    setEmployeeFormJabatan('');
    setEmployeeFormRole('User');
    setEmployeeFormGaji(6500000);
    setEmployeeFormTunjangan(800000);
    setEmployeeFormTransport(400000);
    setEmployeeFormMakan(400000);
  };

  const handleEditEmployeeClick = (emp: Karyawan) => {
    setIsEmployeeFormOpen(true);
    setEmployeeFormId(emp.id);
    setEmployeeFormNama(emp.nama);
    setEmployeeFormEmail(emp.email);
    setEmployeeFormJabatan(emp.jabatan);
    setEmployeeFormRole(emp.role);
    setEmployeeFormGaji(emp.gajiPokok);
    setEmployeeFormTunjangan(emp.tunjanganJabatan);
    setEmployeeFormTransport(emp.uangTransport);
    setEmployeeFormMakan(emp.uangMakan);
  };

  const handleDeleteEmployeeClick = (id: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus data karyawan ${id} ini?`)) {
      api.processDeleteEmployee(id);
      syncWithDisk();
    }
  };

  const handleEmployeeFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeFormNama.trim() || !employeeFormEmail.trim() || !employeeFormJabatan.trim()) {
      alert('Harap isi Nama, Email, dan Jabatan!');
      return;
    }

    const payload = {
      nama: employeeFormNama.trim(),
      email: employeeFormEmail.trim(),
      jabatan: employeeFormJabatan.trim(),
      role: employeeFormRole,
      gajiPokok: Number(employeeFormGaji),
      tunjanganJabatan: Number(employeeFormTunjangan),
      uangTransport: Number(employeeFormTransport),
      uangMakan: Number(employeeFormMakan)
    };

    if (employeeFormId) {
      // Update
      const res = api.processUpdateEmployee({ id: employeeFormId, ...payload });
      if (res.success) {
        alert('Data karyawan berhasil diperbarui.');
        setIsEmployeeFormOpen(false);
        syncWithDisk();
      } else {
        alert(res.message);
      }
    } else {
      // Add
      const res = api.processAddEmployee(payload);
      if (res.success) {
        alert(`Karyawan baru terdaftar dengan ID: ${res.id}`);
        setIsEmployeeFormOpen(false);
        syncWithDisk();
      }
    }
  };

  // Submit Leave
  const handleLeaveRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!simUser) return;
    if (!leaveStartInput || !leaveEndInput || !leaveAlasanInput.trim()) {
      alert('Isi semua formulir permohonan cuti!');
      return;
    }

    const res = api.submitLeave({
      empId: simUser.id,
      start: leaveStartInput,
      end: leaveEndInput,
      alasan: leaveAlasanInput.trim()
    });

    if (res.success) {
      alert('Permohonan cuti berhasil diajukan. Status menunggu tinjauan HR Admin.');
      setLeaveStartInput('');
      setLeaveEndInput('');
      setLeaveAlasanInput('');
      syncWithDisk();
    }
  };

  // Approve Leave
  const handleApproveLeave = (leaveId: string, status: 'Approved' | 'Rejected') => {
    const res = api.updateLeaveStatus(leaveId, status);
    if (res.success) {
      syncWithDisk();
    } else {
      alert(res.message);
    }
  };

  // Update Schedules
  const handleScheduleToggleLibur = (dayHari: string) => {
    const updated = database.jadwal.map(item => {
      if (item.hari === dayHari) {
        return { ...item, isLibur: !item.isLibur };
      }
      return item;
    });
    api.updateSchedules(updated);
    syncWithDisk();
  };

  const handleScheduleTimeChange = (dayHari: string, field: 'jamMasuk' | 'jamPulang', timeVal: string) => {
    const updated = database.jadwal.map(item => {
      if (item.hari === dayHari) {
        return { ...item, [field]: timeVal };
      }
      return item;
    });
    api.updateSchedules(updated);
    syncWithDisk();
  };

  const handleScheduleNumericChange = (dayHari: string, field: 'toleransiMenit' | 'potonganPerMenit', numVal: number) => {
    const updated = database.jadwal.map(item => {
      if (item.hari === dayHari) {
        return { ...item, [field]: numVal };
      }
      return item;
    });
    api.updateSchedules(updated);
    syncWithDisk();
  };

  // Calculate Payslip
  const handleProcessPayrollSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const activeEmpId = payrollEmpSelect || (database.karyawan[0] ? database.karyawan[0].id : '');
    if (!activeEmpId) {
      alert('Tidak ada karyawan yang terdaftar.');
      return;
    }

    const res = api.processAddPayroll({
      karyawanId: activeEmpId,
      bulan: payrollMonthSelect,
      uangLembur: Number(payrollLemburInput),
      bonus: Number(payrollBonusInput)
    });

    if (res.success) {
      const formattedTotal = res.total?.toLocaleString('id-ID');
      setPayrollBonusInput(0);
      setPayrollLemburInput(0);
      setPayrollMessage(`Slip gaji berhasil di-post untuk ID ${activeEmpId} sebesar Rp ${formattedTotal}. Rincian denda keterlambatan ditarik langsung dari absensi.`);
      setTimeout(() => setPayrollMessage(''), 8000);
      syncWithDisk();
    } else {
      alert(res.message);
    }
  };

  // Time Travel Controls
  const handleTimeTravel = (preset: 'ontime' | 'late' | 'out') => {
    if (preset === 'ontime') {
      setCurrentSimTime(new Date('2026-06-08T07:50:00')); // Monday, 07:50 AM (On-Time)
    } else if (preset === 'late') {
      setCurrentSimTime(new Date('2026-06-08T08:35:00')); // Monday, 08:35 AM (Late by 35min)
    } else {
      setCurrentSimTime(new Date('2026-06-08T17:01:00')); // Monday, 05:01 PM (Clock Out)
    }
  };

  // Report aggregates
  const sumTotalSalaryPaid = database.payroll.reduce((sum, p) => sum + p.totalGaji, 0);
  const sumTotalLatePenalties = database.absensi.reduce((sum, a) => sum + (a.potonganTerlambat || 0), 0);
  const totalCutiSubmitted = database.cuti.length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-teal-100 selection:text-teal-900">
      
      {/* Top Professional Header Branding */}
      <header className="bg-slate-900 text-white shadow-md border-b border-teal-500/20 py-5 px-6 shrink-0 relative bg-linear-to-r from-slate-900 via-slate-800 to-teal-950">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-teal-500/10 text-teal-300 font-bold px-2 py-0.5 rounded text-[10px] uppercase border border-teal-500/20 tracking-wider">
                Google Apps Script Integrated
              </span>
              <span className="text-slate-400 text-xs font-mono">• v1.0.0</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white mt-1">HRM GAS System & Builder Portal</h1>
            <p className="text-xs text-slate-300 mt-1">
              Desain PRD komprehensif, script deployment Kode.gs & Index.html, dan Simulator Sandbox Spreadsheet Karyawan.
            </p>
          </div>
          
          <div className="flex gap-2 shrink-0">
            <button
              onClick={() => setActiveMasterTab('SIMULATOR')}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-2 ${
                activeMasterTab === 'SIMULATOR'
                  ? 'bg-teal-500 text-slate-950 font-bold shadow-sm'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
            >
              ⚡ Portal HRM (Simulasi)
            </button>
            <button
              onClick={() => setActiveMasterTab('PRD')}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-2 ${
                activeMasterTab === 'PRD'
                  ? 'bg-teal-500 text-slate-950 font-bold shadow-sm'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
            >
              📃 Dokumen PRD
            </button>
            <button
              onClick={() => setActiveMasterTab('CODE')}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-2 ${
                activeMasterTab === 'CODE'
                  ? 'bg-teal-500 text-slate-950 font-bold shadow-sm'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
            >
              💻 Kode Source GAS
            </button>
            <button
              onClick={() => setActiveMasterTab('SHEETS')}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-2 ${
                activeMasterTab === 'SHEETS'
                  ? 'bg-teal-500 text-slate-950 font-bold shadow-sm'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
            >
              📊 Spreadsheet ({database.karyawan.length} Karyawan)
            </button>
          </div>
        </div>
      </header>

      {/* Main Container Layout */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 flex-1 grid grid-cols-1 gap-8">
        
        {/* ========================================================= */}
        {/* TAB 1: INTERACTIVE SANDBOX SIMULATOR */}
        {/* ========================================================= */}
        {activeMasterTab === 'SIMULATOR' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            
            {/* LEFT COLUMN: CONTROL & SIMULATION PANEL (TIME TRAVEL & LOGS) */}
            <div className="lg:col-span-1 space-y-6">
              
              {/* Virtual Clock Panel */}
              <div className="border border-slate-200 bg-white rounded-2xl p-5 shadow-xs">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5 mb-3">
                  <Clock className="w-4.5 h-4.5 text-teal-600" /> Jam Simulasi Sandbox
                </h3>
                
                <div className="bg-slate-900 text-emerald-400 p-4 rounded-xl text-center font-mono select-none relative overflow-hidden ring-1 ring-emerald-500/10">
                  <span className="text-[10px] text-slate-400 tracking-wider block font-sans mb-1">
                    {getDayName(currentSimTime)}, {currentSimTime.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                  <span className="text-2xl font-bold font-mono tracking-widest block font-bold">
                    {currentSimTime.toTimeString().split(' ')[0]}
                  </span>
                  <span className="text-[9px] text-slate-500 block font-sans mt-1">
                    (Semua absensi disesuaikan waktu simulator ini)
                  </span>
                </div>

                {/* Clock adjustments */}
                <div className="mt-4 space-y-3">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setIsClockRunning(!isClockRunning)}
                      className={`flex-1 text-[11px] font-bold py-1.5 px-2 rounded-lg transition ${
                        isClockRunning 
                          ? 'bg-rose-50 text-rose-700 border border-rose-100' 
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                      }`}
                    >
                      {isClockRunning ? '⏸️ Pause Waktu' : '▶️ Resume Waktu'}
                    </button>
                    <button
                      onClick={() => setCurrentSimTime(new Date())}
                      className="text-[11px] font-bold py-1.5 px-2 rounded-lg bg-slate-50 border text-slate-700 hover:bg-slate-100 flex items-center justify-center gap-1"
                    >
                      <RefreshCw className="w-3 h-3" /> RealTime
                    </button>
                  </div>

                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Fast Presets Pengujian:</p>
                  
                  <div className="grid grid-cols-1 gap-1.5 text-[11px]">
                    <button
                      onClick={() => handleTimeTravel('ontime')}
                      className="w-full text-left p-2 rounded-lg border bg-slate-50 hover:bg-teal-50 hover:border-teal-200 text-slate-700 flex items-center justify-between"
                    >
                      <span>🕒 Senin Pagi - 07:50 AM</span>
                      <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-1.5 rounded">Tepat</span>
                    </button>
                    <button
                      onClick={() => handleTimeTravel('late')}
                      className="w-full text-left p-2 rounded-lg border bg-slate-50 hover:bg-rose-50 hover:border-rose-200 text-slate-700 flex items-center justify-between"
                    >
                      <span>🕒 Senin Pagi - 08:35 AM</span>
                      <span className="text-[9px] bg-rose-100 text-rose-800 font-bold px-1.5 rounded">Terlambat</span>
                    </button>
                    <button
                      onClick={() => handleTimeTravel('out')}
                      className="w-full text-left p-2 rounded-lg border bg-slate-50 hover:bg-amber-50 hover:border-amber-200 text-slate-700 flex items-center justify-between"
                    >
                      <span>🕒 Senin Sore - 05:01 PM</span>
                      <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-1.5 rounded">Pulang</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Persona Quick login selectors */}
              <div className="border border-slate-200 bg-white rounded-2xl p-5 shadow-xs">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5 mb-1.5">
                  <Users className="w-4.5 h-4.5 text-teal-600" /> 1-Click Login Sim Karyawan
                </h3>
                <p className="text-[11px] text-slate-400 mb-3">Login as different user to test user-specific roles easily.</p>
                
                <div className="space-y-2">
                  <button
                    onClick={() => handleQuickLogin('admin@gashrm.com')}
                    className="w-full text-left p-2.5 rounded-xl border hover:border-rose-300 hover:bg-rose-50/25 transition text-xs flex justify-between items-center"
                  >
                    <div>
                      <strong className="text-slate-800 block text-[11px]">Budi Santoso</strong>
                      <span className="text-[10px] text-slate-400 font-mono">admin@gashrm.com</span>
                    </div>
                    <span className="text-[9px] font-bold bg-rose-100 text-rose-800 px-2 py-0.5 rounded">HR Admin</span>
                  </button>

                  <button
                    onClick={() => handleQuickLogin('siti@gashrm.com')}
                    className="w-full text-left p-2.5 rounded-xl border hover:border-teal-300 hover:bg-teal-50/25 transition text-xs flex justify-between items-center"
                  >
                    <div>
                      <strong className="text-slate-800 block text-[11px]">Siti Rahma</strong>
                      <span className="text-[10px] text-slate-400 font-mono">siti@gashrm.com</span>
                    </div>
                    <span className="text-[9px] font-bold bg-teal-100 text-teal-800 px-2 py-0.5 rounded">Karyawan</span>
                  </button>

                  <button
                    onClick={() => handleQuickLogin('rian@gashrm.com')}
                    className="w-full text-left p-2.5 rounded-xl border hover:border-teal-300 hover:bg-teal-50/25 transition text-xs flex justify-between items-center"
                  >
                    <div>
                      <strong className="text-slate-800 block text-[11px]">Rian Wijaya</strong>
                      <span className="text-[10px] text-slate-400 font-mono">rian@gashrm.com</span>
                    </div>
                    <span className="text-[9px] font-bold bg-teal-100 text-teal-800 px-2 py-0.5 rounded">Karyawan</span>
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: THE ACTUAL APP SIMULATOR WINDOW */}
            <div className="lg:col-span-3 space-y-6">
              
              {/* If Not Logged In screen inside simulator */}
              {!simUser ? (
                <div className="border border-slate-200 bg-white rounded-3xl p-8 text-center min-h-[400px] flex flex-col justify-center max-w-lg mx-auto shadow-sm">
                  <div className="w-16 h-16 rounded-2xl bg-teal-50 flex items-center justify-center text-3xl mx-auto mb-4">
                    💼
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 tracking-tight">Portal HRM Google Sheets</h3>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto mb-6">
                    Aplikasi sistem login ter-otentikasi otomatis membaca email terdaftar di spreadsheet karyawan.
                  </p>

                  <form onSubmit={handleLoginSubmit} className="space-y-4 max-w-xs mx-auto w-full text-left">
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1.5">Alamat Email Karyawan</label>
                      <input
                        type="email"
                        value={loginEmailInput}
                        onChange={(e) => setLoginEmailInput(e.target.value)}
                        placeholder="Masukkan email (e.g. siti@gashrm.com)"
                        className="w-full border border-slate-200 bg-slate-50 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-teal-500 focus:bg-white transition"
                      />
                    </div>
                    
                    <button
                      type="submit"
                      className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs py-3 rounded-xl transition shadow-xs"
                    >
                      Login Portal Karyawan
                    </button>

                    {loginError && (
                      <p className="text-rose-500 text-center text-[11px] font-semibold mt-2">
                        ❌ {loginError}
                      </p>
                    )}
                  </form>

                  <div className="border-t border-slate-100 mt-6 pt-4">
                    <p className="text-[10px] text-slate-400">
                      Anda dapat menggunakan panel <strong>"1-Click Login"</strong> di sebelah kiri untuk login instan tanpa mengetik email.
                    </p>
                  </div>
                </div>
              ) : (
                /* Authenticated Application Sandbox Environment */
                <div className="border border-slate-200 bg-white rounded-2xl shadow-sm overflow-hidden min-h-[500px] flex flex-col">
                  
                  {/* Persona Header Bar */}
                  <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-teal-600 text-white font-bold flex items-center justify-center">
                        {simUser.nama.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <strong className="text-slate-900 text-sm">{simUser.nama}</strong>
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${
                            simUser.role === 'Admin' 
                              ? 'bg-rose-50 text-rose-800 border-rose-200' 
                              : 'bg-teal-50 text-teal-800 border-teal-200'
                          }`}>
                            {simUser.role}
                          </span>
                        </div>
                        <span className="text-xs text-slate-500 block mt-0.5">{simUser.jabatan} — <code className="text-[10.5px] font-mono text-slate-400">{simUser.email}</code></span>
                      </div>
                    </div>

                    <button
                      onClick={handleLogout}
                      className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-xl transition flex items-center gap-1.5"
                    >
                      <LogOut className="w-3.5 h-3.5" /> Logout
                    </button>
                  </div>

                  {/* Portal Workspace Grid Layout */}
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-4 min-h-[450px]">
                    
                    {/* Navigation Rail representing Index.html's actual menu */}
                    <aside className="md:col-span-1 bg-slate-50/50 border-r border-slate-200/60 p-4 space-y-1 select-none flex flex-col justify-between">
                      <div className="space-y-1">
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest px-3 py-1">Karyawan Portal</p>
                        
                        <button
                          onClick={() => setSimSubTab('ABSENSI')}
                          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition flex items-center gap-2 ${
                            simSubTab === 'ABSENSI'
                              ? 'bg-teal-600 text-white shadow-xs'
                              : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <Clock3 className="w-3.5 h-3.5" /> Mandiri Absensi
                        </button>

                        <button
                          onClick={() => setSimSubTab('CUTI')}
                          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition flex items-center gap-2 ${
                            simSubTab === 'CUTI'
                              ? 'bg-teal-600 text-white shadow-xs'
                              : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <FileText className="w-3.5 h-3.5" /> Pengajuan Cuti
                        </button>

                        <button
                          onClick={() => setSimSubTab('PAYSLIP')}
                          className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition flex items-center gap-2 ${
                            simSubTab === 'PAYSLIP'
                              ? 'bg-teal-600 text-white shadow-xs'
                              : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <Receipt className="w-3.5 h-3.5" /> Slip Gaji Saya
                        </button>

                        {/* Admin Modules */}
                        {simUser.role === 'Admin' && (
                          <div className="pt-4 mt-2 border-t border-slate-200">
                            <p className="text-[9px] font-bold text-rose-600 uppercase tracking-widest px-3 py-1">HR Admin Area</p>
                            
                            <button
                              onClick={() => setSimSubTab('KELOLA_KARYAWAN')}
                              className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition flex items-center gap-2 ${
                                simSubTab === 'KELOLA_KARYAWAN'
                                  ? 'bg-rose-600 text-white shadow-xs'
                                  : 'text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              <Users className="w-3.5 h-3.5" /> Kelola Karyawan
                            </button>

                            <button
                              onClick={() => setSimSubTab('ATUR_JADWAL')}
                              className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition flex items-center gap-2 ${
                                simSubTab === 'ATUR_JADWAL'
                                  ? 'bg-rose-600 text-white shadow-xs'
                                  : 'text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              <Settings className="w-3.5 h-3.5" /> Atur Jadwal Kerja
                            </button>

                            <button
                              onClick={() => setSimSubTab('APPROVE_CUTI')}
                              className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition flex items-center gap-2 ${
                                simSubTab === 'APPROVE_CUTI'
                                  ? 'bg-rose-600 text-white shadow-xs'
                                  : 'text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              <CheckCircle className="w-3.5 h-3.5" /> Persetujuan Cuti
                            </button>

                            <button
                              onClick={() => setSimSubTab('PROSES_PAYROLL')}
                              className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition flex items-center gap-2 ${
                                simSubTab === 'PROSES_PAYROLL'
                                  ? 'bg-rose-600 text-white shadow-xs'
                                  : 'text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              <DollarSign className="w-3.5 h-3.5" /> Proses Payroll
                            </button>

                            <button
                              onClick={() => setSimSubTab('LAPORAN')}
                              className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold transition flex items-center gap-2 ${
                                simSubTab === 'LAPORAN'
                                  ? 'bg-rose-600 text-white shadow-xs'
                                  : 'text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              <LineChart className="w-3.5 h-3.5" /> Laporan & Rekap
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="p-2.5 border-t text-[10px] text-slate-400 font-medium">
                        Portal ini merepresentasikan desain visual aseli dari <code className="font-mono text-emerald-700">Index.html</code> webapp.
                      </div>
                    </aside>

                    {/* Actual View Area corresponding to Index.html views */}
                    <div className="md:col-span-3 p-6 text-xs text-slate-700">
                      
                      {/* SUB TAB: ABSENSI */}
                      {simSubTab === 'ABSENSI' && (
                        <div className="space-y-6">
                          <div className="border-b pb-3">
                            <h3 className="text-base font-bold text-slate-900">🕒 Presensi Mandiri Karyawan</h3>
                            <p className="text-xs text-slate-500 mt-0.5">Catat kehadiran harian masuk dan pulang kerja Anda.</p>
                          </div>

                          {/* Todays status card */}
                          {(() => {
                            const todayStr = currentSimTime.toISOString().split('T')[0];
                            const todayLog = database.absensi.find(a => a.karyawanId === simUser.id && a.tanggal === todayStr);
                            
                            return (
                              <div className="space-y-6">
                                <div className="bg-slate-50 border p-5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
                                  <div className="text-center sm:text-left">
                                    <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Status Kehadiran Hari ini</span>
                                    <div className="mt-1 flex items-center gap-2 justify-center sm:justify-start">
                                      {todayLog ? (
                                        <span className={`text-xs font-bold px-3 py-1 rounded-full border ${
                                          todayLog.status === 'Tepat Waktu' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                                          todayLog.status === 'Cuti' ? 'bg-violet-50 text-violet-800 border-violet-200' :
                                          'bg-rose-50 text-rose-800 border-rose-200'
                                        }`}>
                                          ● {todayLog.status}
                                        </span>
                                      ) : (
                                        <span className="text-xs font-bold px-3 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-full">
                                          ● Belum Melakukan Absen
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-[10px] text-slate-450 mt-1 max-w-xs leading-relaxed">Sistem membatasi satu kali siklus clock in & out per hari kerja harian.</p>
                                  </div>

                                  <div className="flex gap-2">
                                    <button
                                      onClick={handleClockIn}
                                      disabled={!!todayLog}
                                      className="bg-teal-600 hover:bg-teal-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold px-4 py-2.5 rounded-xl transition cursor-pointer disabled:cursor-not-allowed"
                                    >
                                      Clock In
                                    </button>
                                    <button
                                      onClick={handleClockOut}
                                      disabled={!todayLog || todayLog.jamPulang !== '-'}
                                      className="bg-amber-500 hover:bg-amber-600 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold px-4 py-2.5 rounded-xl transition cursor-pointer disabled:cursor-not-allowed"
                                    >
                                      Clock Out
                                    </button>
                                  </div>
                                </div>

                                {/* Todays Log breakdown */}
                                <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/20">
                                  <h4 className="font-bold text-slate-800 text-xs mb-3">Detil Absensi Hari Ini ({todayStr})</h4>
                                  
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="p-3 bg-white border border-slate-200 rounded-xl">
                                      <span className="text-slate-400 text-[10px] block">🚪 Jam Masuk (Clock-In)</span>
                                      <strong className="text-slate-800 font-mono text-sm mt-0.5 block">
                                        {todayLog ? todayLog.jamMasuk : '--:--:--'}
                                      </strong>
                                    </div>

                                    <div className="p-3 bg-white border border-slate-200 rounded-xl">
                                      <span className="text-slate-400 text-[10px] block">🏁 Jam Pulang (Clock-Out)</span>
                                      <strong className="text-slate-800 font-mono text-sm mt-0.5 block">
                                        {todayLog ? todayLog.jamPulang : '--:--:--'}
                                      </strong>
                                    </div>

                                    <div className="p-3 bg-white border border-slate-200 rounded-xl">
                                      <span className="text-slate-400 text-[10px] block">⏱️ Kalkulasi Keterlambatan</span>
                                      <strong className="text-slate-800 font-mono text-sm mt-0.5 block text-rose-600">
                                        {todayLog ? `${todayLog.terlambatMenit} Menit` : '0 Menit'}
                                      </strong>
                                    </div>

                                    <div className="p-3 bg-white border border-slate-200 rounded-xl">
                                      <span className="text-slate-400 text-[10px] block">💸 Potongan Biaya Terlambat</span>
                                      <strong className="text-slate-800 font-mono text-sm mt-0.5 block text-rose-600">
                                        {todayLog ? `Rp ${todayLog.potonganTerlambat.toLocaleString('id-ID')}` : 'Rp 0'}
                                      </strong>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })()}
                        </div>
                      )}

                      {/* SUB TAB: CUTI */}
                      {simSubTab === 'CUTI' && (
                        <div className="space-y-6">
                          <div className="border-b pb-3">
                            <h3 className="text-base font-bold text-slate-900">📄 Form Pengajuan Cuti Karyawan</h3>
                            <p className="text-xs text-slate-500 mt-0.5">Ajukan ketidakhadiran berbayar (Approved) demi mengamankan bonus kehadiran bulanan.</p>
                          </div>

                          <form onSubmit={handleLeaveRequestSubmit} className="space-y-4 max-w-lg border border-slate-200 p-5 rounded-2xl bg-slate-50/40">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label className="block text-slate-500 font-semibold mb-1.5">Tanggal Mulai Cuti</label>
                                <input
                                  type="date"
                                  value={leaveStartInput}
                                  onChange={(e) => setLeaveStartInput(e.target.value)}
                                  className="w-full border rounded-xl px-3 py-2 bg-white outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-slate-500 font-semibold mb-1.5">Tanggal Selesai Cuti</label>
                                <input
                                  type="date"
                                  value={leaveEndInput}
                                  onChange={(e) => setLeaveEndInput(e.target.value)}
                                  className="w-full border rounded-xl px-3 py-2 bg-white outline-none"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block text-slate-500 font-semibold mb-1.5">Alasan Cuti / Urgensi</label>
                              <textarea
                                value={leaveAlasanInput}
                                onChange={(e) => setLeaveAlasanInput(e.target.value)}
                                placeholder="Tuliskan keterangan lengkap pengajuan cuti Anda..."
                                rows={3}
                                className="w-full border rounded-xl px-3 py-2 bg-white outline-none"
                              ></textarea>
                            </div>

                            <button
                              type="submit"
                              className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-4 py-2 rounded-xl transition"
                            >
                              Kirim Permohonan Cuti
                            </button>
                          </form>

                          {/* User list history */}
                          <div className="pt-4">
                            <h4 className="font-bold text-slate-800 text-xs mb-3">Histori Pengajuan Cuti Anda</h4>
                            <div className="border border-slate-200 rounded-xl overflow-hidden">
                              <table className="w-full text-left text-xs bg-white">
                                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] border-b">
                                  <tr>
                                    <th className="px-4 py-2">ID Cuti</th>
                                    <th className="px-4 py-2">Mulai</th>
                                    <th className="px-4 py-2">Selesai</th>
                                    <th className="px-4 py-2">Alasan</th>
                                    <th className="px-4 py-2 text-center">Status</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y text-[11px] text-slate-600">
                                  {database.cuti.filter(c => c.karyawanId === simUser.id).length === 0 ? (
                                    <tr>
                                      <td colSpan={5} className="text-center p-4 italic text-slate-400">Belum ada pengajuan cuti.</td>
                                    </tr>
                                  ) : (
                                    database.cuti.filter(c => c.karyawanId === simUser.id).map(item => (
                                      <tr key={item.id} className="hover:bg-slate-50">
                                        <td className="px-4 py-2.5 font-bold font-mono">{item.id}</td>
                                        <td className="px-4 py-2.5">{item.tanggalMulai}</td>
                                        <td className="px-4 py-2.5">{item.tanggalSelesai}</td>
                                        <td className="px-4 py-2.5 max-w-[200px] truncate" title={item.alasan}>{item.alasan}</td>
                                        <td className="px-4 py-2.5 text-center font-bold">
                                          <span className={`px-2 py-0.5 rounded-full ${
                                            item.status === 'Approved' ? 'bg-emerald-50 text-emerald-800' :
                                            item.status === 'Rejected' ? 'bg-rose-50 text-rose-800' :
                                            'bg-amber-50 text-amber-800'
                                          }`}>
                                            {item.status}
                                          </span>
                                        </td>
                                      </tr>
                                    ))
                                  )}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* SUB TAB: PAYSLIP */}
                      {simSubTab === 'PAYSLIP' && (
                        <div className="space-y-6">
                          <div className="border-b pb-3">
                            <h3 className="text-base font-bold text-slate-900">💰 Slip Gaji Saya</h3>
                            <p className="text-xs text-slate-500 mt-0.5">Tinjau sirkulasi upah bulanan dari database HR.</p>
                          </div>

                          {(() => {
                            const mySlips = database.payroll.filter(p => p.karyawanId === simUser.id);
                            
                            if (mySlips.length === 0) {
                              return (
                                <div className="p-4 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl space-y-1">
                                  <p className="font-bold flex items-center gap-1">
                                    <AlertCircle className="w-4 h-4" /> Belum menerima slip gaji
                                  </p>
                                  <p className="text-[11px] text-amber-750">
                                    Prosedur payroll Anda untuk bulan ini belum dijalankan atau dikeluarkan oleh HR Admin. Loginlah sebagai Admin Budi Santoso untuk mengkalkulasi dan mencairkan slip ini.
                                  </p>
                                </div>
                              );
                            }

                            return (
                              <div className="space-y-6">
                                {mySlips.map(slip => (
                                  <div key={slip.id} className="border border-slate-200 rounded-2xl p-6 bg-slate-50/20 shadow-xs space-y-4">
                                    <div className="flex justify-between items-start border-b pb-4">
                                      <div>
                                        <strong className="text-slate-900 text-sm">{slip.nama}</strong>
                                        <p className="text-[10px] text-slate-400 mt-0.5">Karyawan ID: {slip.karyawanId}</p>
                                      </div>
                                      <div className="text-right">
                                        <span className="text-[11px] font-mono text-teal-800 font-bold bg-teal-50 px-2.5 py-0.5 rounded-full inline-block">
                                          Bulan Gaji: {slip.bulan}
                                        </span>
                                        <span className="text-[9.5px] font-mono text-slate-400 block mt-1">Invoice: {slip.id}</span>
                                      </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                      {/* Earnings column */}
                                      <div className="bg-white border rounded-xl p-4 space-y-2">
                                        <h5 className="font-bold text-emerald-800 text-[11px] uppercase tracking-wider border-b pb-1.5">➕ Pendapatan Tetap &amp; Insentif</h5>
                                        <div className="flex justify-between">
                                          <span className="text-slate-500">Gaji Pokok:</span>
                                          <strong>Rp {slip.gajiPokok.toLocaleString('id-ID')}</strong>
                                        </div>
                                        <div className="flex justify-between">
                                          <span className="text-slate-500">Tunjangan Jabatan:</span>
                                          <strong>Rp {slip.tunjanganJabatan.toLocaleString('id-ID')}</strong>
                                        </div>
                                        <div className="flex justify-between">
                                          <span className="text-slate-500">Uang Transportasi:</span>
                                          <strong>Rp {slip.uangTransport.toLocaleString('id-ID')}</strong>
                                        </div>
                                        <div className="flex justify-between">
                                          <span className="text-slate-500">Uang Makan:</span>
                                          <strong>Rp {slip.uangMakan.toLocaleString('id-ID')}</strong>
                                        </div>
                                        <div className="flex justify-between">
                                          <span className="text-slate-500">Kompensasi Lembur:</span>
                                          <strong>Rp {slip.uangLembur.toLocaleString('id-ID')}</strong>
                                        </div>
                                        <div className="flex justify-between">
                                          <span className="text-slate-500">Bonus Khusus:</span>
                                          <strong>Rp {slip.bonus.toLocaleString('id-ID')}</strong>
                                        </div>
                                      </div>

                                      {/* Deductions column */}
                                      <div className="bg-white border rounded-xl p-4 space-y-2">
                                        <h5 className="font-bold text-rose-800 text-[11px] uppercase tracking-wider border-b pb-1.5">➖ Potongan (Sanksi)</h5>
                                        <div className="flex justify-between">
                                          <span className="text-slate-500">Denda Keterlambatan:</span>
                                          <strong className="text-rose-600 font-mono">- Rp {slip.potonganTerlambat.toLocaleString('id-ID')}</strong>
                                        </div>
                                        <p className="text-[10px] text-slate-400 bg-rose-50/30 p-2 border border-rose-100 rounded-lg inline-block text-left italic mt-2 leading-relaxed">
                                          Akumulasi potongan telat harian ditarik otomatis dari rekam sidik absensi yang terlambat pada database Google Spreadsheet absensi.
                                        </p>
                                      </div>
                                    </div>

                                    {/* Net payout */}
                                    <div className="border-t pt-4 flex flex-col sm:flex-row items-center justify-between bg-slate-50 p-4 rounded-xl gap-2">
                                      <div>
                                        <span className="text-xs font-semibold text-slate-500">TOTAL BERSIH (NETTO) DITERIMA</span>
                                        <p className="text-[9.5px] text-slate-400">Ditransfer langsung dari rekening bank korporasi</p>
                                      </div>
                                      <strong className="text-lg font-bold text-teal-700 font-mono">
                                        Rp {slip.totalGaji.toLocaleString('id-ID')}
                                      </strong>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            );
                          })()}
                        </div>
                      )}

                      {/* SUB TAB: KELOLA KARYAWAN (Admin Only) */}
                      {simSubTab === 'KELOLA_KARYAWAN' && simUser.role === 'Admin' && (
                        <div className="space-y-6">
                          <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-3">
                            <div>
                              <h3 className="text-base font-bold text-slate-900">👥 Kelola Data Karyawan (CRUD)</h3>
                              <p className="text-xs text-slate-500 mt-0.5">Tambahkan karyawan baru atau konfigurasikan upah gaji.</p>
                            </div>
                            
                            {!isEmployeeFormOpen && (
                              <button
                                onClick={handleOpenAddEmployee}
                                className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-3 py-2 rounded-xl text-xs transition flex items-center gap-1"
                              >
                                <Plus className="w-3.5 h-3.5" /> Tambah Karyawan
                              </button>
                            )}
                          </div>

                          {/* Collapse Employee form */}
                          {isEmployeeFormOpen && (
                            <form onSubmit={handleEmployeeFormSubmit} className="border border-slate-200 rounded-2xl bg-slate-50/40 p-5 space-y-4 max-w-4xl">
                              <h4 className="font-bold text-slate-800 text-xs py-1 border-b">
                                {employeeFormId ? `Ubah Data Karyawan (${employeeFormId})` : 'Formulir Karyawan Baru'}
                              </h4>

                              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                                <div className="sm:col-span-2">
                                  <label className="block text-slate-500 font-semibold mb-1">Nama Lengkap</label>
                                  <input
                                    type="text"
                                    value={employeeFormNama}
                                    onChange={(e) => setEmployeeFormNama(e.target.value)}
                                    placeholder="contoh: Siti Aminah"
                                    className="w-full border rounded-lg p-2 bg-white text-xs"
                                  />
                                </div>
                                <div className="sm:col-span-2">
                                  <label className="block text-slate-500 font-semibold mb-1">Alamat Email</label>
                                  <input
                                    type="email"
                                    value={employeeFormEmail}
                                    onChange={(e) => setEmployeeFormEmail(e.target.value)}
                                    placeholder="contoh: siti.aminah@co.id"
                                    className="w-full border rounded-lg p-2 bg-white text-xs"
                                  />
                                </div>
                                <div>
                                  <label className="block text-slate-500 font-semibold mb-1">Jabatan / Judul</label>
                                  <input
                                    type="text"
                                    value={employeeFormJabatan}
                                    onChange={(e) => setEmployeeFormJabatan(e.target.value)}
                                    placeholder="contoh: QA Lead"
                                    className="w-full border rounded-lg p-2 bg-white text-xs"
                                  />
                                </div>
                                <div>
                                  <label className="block text-slate-500 font-semibold mb-1">Role Aplikasi</label>
                                  <select
                                    value={employeeFormRole}
                                    onChange={(e) => setEmployeeFormRole(e.target.value as 'Admin' | 'User')}
                                    className="w-full border rounded-lg p-2 bg-white text-xs"
                                  >
                                    <option value="User">User / Karyawan</option>
                                    <option value="Admin">HR Admin</option>
                                  </select>
                                </div>
                                <div>
                                  <label className="block text-slate-500 font-semibold mb-1">Gaji Pokok (Rp)</label>
                                  <input
                                    type="number"
                                    value={employeeFormGaji}
                                    onChange={(e) => setEmployeeFormGaji(Number(e.target.value))}
                                    className="w-full border rounded-lg p-2 bg-white text-xs font-mono"
                                  />
                                </div>
                                <div>
                                  <label className="block text-slate-500 font-semibold mb-1">Tunjangan Jabatan</label>
                                  <input
                                    type="number"
                                    value={employeeFormTunjangan}
                                    onChange={(e) => setEmployeeFormTunjangan(Number(e.target.value))}
                                    className="w-full border rounded-lg p-2 bg-white text-xs font-mono"
                                  />
                                </div>
                                <div>
                                  <label className="block text-slate-500 font-semibold mb-1">Uang Transportasi</label>
                                  <input
                                    type="number"
                                    value={employeeFormTransport}
                                    onChange={(e) => setEmployeeFormTransport(Number(e.target.value))}
                                    className="w-full border rounded-lg p-2 bg-white text-xs font-mono"
                                  />
                                </div>
                                <div>
                                  <label className="block text-slate-500 font-semibold mb-1">Uang Makan</label>
                                  <input
                                    type="number"
                                    value={employeeFormMakan}
                                    onChange={(e) => setEmployeeFormMakan(Number(e.target.value))}
                                    className="w-full border rounded-lg p-2 bg-white text-xs font-mono"
                                  />
                                </div>
                              </div>

                              <div className="flex gap-1.5 pt-2">
                                <button
                                  type="submit"
                                  className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-4 py-2 rounded-xl transition"
                                >
                                  Simpan Database Karyawan
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setIsEmployeeFormOpen(false)}
                                  className="bg-slate-200 text-slate-700 font-bold px-4 py-2 rounded-xl transition"
                                >
                                  Batalkan
                                </button>
                              </div>
                            </form>
                          )}

                          {/* Employees Table Grid representation */}
                          <div className="border border-slate-200 rounded-2xl overflow-hidden">
                            <table className="w-full text-left bg-white text-xs">
                              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] border-b">
                                <tr>
                                  <th className="px-4 py-3">ID / Nama</th>
                                  <th className="px-4 py-3">Email</th>
                                  <th className="px-4 py-3">Jabatan / Role</th>
                                  <th className="px-4 py-3 text-right">Gaji Pokok</th>
                                  <th className="px-4 py-3 text-center">Aksi</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y text-[11px] text-slate-600">
                                {database.karyawan.map(emp => (
                                  <tr key={emp.id} className="hover:bg-slate-50/50">
                                    <td className="px-4 py-3.5 flex items-center gap-2">
                                      <span className="font-mono text-slate-400 font-bold">{emp.id}</span>
                                      <strong className="text-slate-800 font-bold text-xs">{emp.nama}</strong>
                                    </td>
                                    <td className="px-4 py-3.5 font-mono text-[10px] text-slate-450">{emp.email}</td>
                                    <td className="px-4 py-3.5">
                                      <span className="font-semibold block">{emp.jabatan}</span>
                                      <span className={`text-[8.5px] font-bold px-1.5 rounded-sm inline-block mt-0.5 ${
                                        emp.role === 'Admin' ? 'bg-rose-100 text-rose-800' : 'bg-teal-100 text-teal-800'
                                      }`}>
                                        {emp.role}
                                      </span>
                                    </td>
                                    <td className="px-4 py-3.5 text-right font-mono font-bold text-emerald-800">
                                      Rp {emp.gajiPokok.toLocaleString('id-ID')}
                                    </td>
                                    <td className="px-4 py-3.5 text-center flex items-center justify-center gap-1.5 pt-4">
                                      <button
                                        onClick={() => handleEditEmployeeClick(emp)}
                                        className="bg-amber-100/60 hover:bg-amber-200/80 text-amber-900 font-bold px-2 py-1 rounded text-[10px] transition"
                                      >
                                        Edit
                                      </button>
                                      {emp.id !== 'EMP-001' && (
                                        <button
                                          onClick={() => handleDeleteEmployeeClick(emp.id)}
                                          className="bg-rose-100/60 hover:bg-rose-200/80 text-rose-900 font-bold px-2 py-1 rounded text-[10px] transition"
                                        >
                                          Del
                                        </button>
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                      {/* SUB TAB: ATUR JADWAL */}
                      {simSubTab === 'ATUR_JADWAL' && simUser.role === 'Admin' && (
                        <div className="space-y-6">
                          <div className="border-b pb-3">
                            <h3 className="text-base font-bold text-slate-900">⚙️ Atur Aturan &amp; Jam Jadwal Kerja</h3>
                            <p className="text-xs text-slate-500 mt-0.5">Konfigurasikan skema telat, denda, dan dispensasi dispensasi keterlambatan.</p>
                          </div>

                          <div className="border border-slate-200 rounded-2xl overflow-hidden">
                            <table className="w-full text-left bg-white text-xs">
                              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] border-b">
                                <tr>
                                  <th className="px-4 py-3">Hari</th>
                                  <th className="px-4 py-3 text-center">Status Libur</th>
                                  <th className="px-4 py-3 text-center">Jam Masuk</th>
                                  <th className="px-4 py-3 text-center">Jam Pulang</th>
                                  <th className="px-4 py-3 text-center">Toleransi (Menit)</th>
                                  <th className="px-4 py-3 text-right">Potongan / Menit</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y text-[11px] text-slate-600 bg-white">
                                {database.jadwal.map((sched, idx) => (
                                  <tr key={sched.hari} className="hover:bg-slate-50">
                                    <td className="px-4 py-3.5 font-bold text-slate-800">{sched.hari}</td>
                                    <td className="px-4 py-3.5 text-center">
                                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                                        <input
                                          type="checkbox"
                                          checked={sched.isLibur}
                                          onChange={() => handleScheduleToggleLibur(sched.hari)}
                                          className="accent-rose-600 rounded"
                                        />
                                        <span className={`text-[9.5px] font-bold ${sched.isLibur ? 'text-amber-600' : 'text-slate-400'}`}>
                                          Libur
                                        </span>
                                      </label>
                                    </td>
                                    
                                    <td className="px-4 py-3.5 text-center">
                                      <input
                                        type="text"
                                        value={sched.jamMasuk}
                                        onChange={(e) => handleScheduleTimeChange(sched.hari, 'jamMasuk', e.target.value)}
                                        className="border rounded px-2 py-0.5 w-16 text-center text-xs font-mono font-bold"
                                        disabled={sched.isLibur}
                                      />
                                    </td>

                                    <td className="px-4 py-3.5 text-center">
                                      <input
                                        type="text"
                                        value={sched.jamPulang}
                                        onChange={(e) => handleScheduleTimeChange(sched.hari, 'jamPulang', e.target.value)}
                                        className="border rounded px-2 py-0.5 w-16 text-center text-xs font-mono font-bold"
                                        disabled={sched.isLibur}
                                      />
                                    </td>

                                    <td className="px-4 py-3.5 text-center">
                                      <input
                                        type="number"
                                        value={sched.toleransiMenit}
                                        onChange={(e) => handleScheduleNumericChange(sched.hari, 'toleransiMenit', Number(e.target.value))}
                                        className="border rounded px-2 py-0.5 w-12 text-center text-xs font-bold"
                                        disabled={sched.isLibur}
                                      />
                                    </td>

                                    <td className="px-4 py-3.5 text-right">
                                      <span className="text-slate-400 font-mono text-[10px] mr-1">Rp</span>
                                      <input
                                        type="number"
                                        value={sched.potonganPerMenit}
                                        onChange={(e) => handleScheduleNumericChange(sched.hari, 'potonganPerMenit', Number(e.target.value))}
                                        className="border rounded px-2 py-0.5 w-20 text-right text-xs font-mono font-bold text-rose-600"
                                        disabled={sched.isLibur}
                                      />
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                      {/* SUB TAB: APPROVE_CUTI */}
                      {simSubTab === 'APPROVE_CUTI' && simUser.role === 'Admin' && (
                        <div className="space-y-6">
                          <div className="border-b pb-3">
                            <h3 className="text-base font-bold text-slate-900">✅ Verifikasi Persetujuan Cuti</h3>
                            <p className="text-xs text-slate-500 mt-0.5">Berikan persetujuan ijin kerja. Ter-integrasi otomatis menyisipkan tabel absensi harian.</p>
                          </div>

                          <div className="border border-slate-200 rounded-2xl overflow-hidden">
                            <table className="w-full text-left bg-white text-xs">
                              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] border-b">
                                <tr>
                                  <th className="px-4 py-3">ID Cuti</th>
                                  <th className="px-4 py-3">Pemohon Karyawan</th>
                                  <th className="px-4 py-3">Periode Cuti</th>
                                  <th className="px-4 py-3">Alasan / Urgensi</th>
                                  <th className="px-4 py-3 text-center">Status</th>
                                  <th className="px-4 py-3 text-center">Opsi Approval</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y text-[11px] text-slate-600 bg-white">
                                {database.cuti.filter(c => c.status === 'Pending').length === 0 ? (
                                  <tr>
                                    <td colSpan={6} className="text-center p-6 italic text-slate-400">
                                      Tidak ada pengajuan cuti berstatus "Pending" saat ini.
                                    </td>
                                  </tr>
                                ) : (
                                  database.cuti.filter(c => c.status === 'Pending').map(item => (
                                    <tr key={item.id} className="hover:bg-slate-50">
                                      <td className="px-4 py-3 font-bold font-mono">{item.id}</td>
                                      <td className="px-4 py-3 text-slate-755 font-bold">{item.nama}</td>
                                      <td className="px-4 py-3 font-semibold">
                                        {item.tanggalMulai} s/d {item.tanggalSelesai}
                                      </td>
                                      <td className="px-4 py-3 text-slate-450 leading-relaxed max-w-[150px] truncate" title={item.alasan}>{item.alasan}</td>
                                      <td className="px-4 py-3 text-center">
                                        <span className="bg-amber-50 text-amber-800 border-amber-200 border px-2.5 py-0.5 rounded-full font-bold">
                                          {item.status}
                                        </span>
                                      </td>
                                      <td className="px-4 py-3 text-center flex items-center justify-center gap-1.5 pt-4">
                                        <button
                                          onClick={() => handleApproveLeave(item.id, 'Approved')}
                                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-2 py-1 rounded text-[10px] transition"
                                        >
                                          Setujui
                                        </button>
                                        <button
                                          onClick={() => handleApproveLeave(item.id, 'Rejected')}
                                          className="bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold px-2 py-1 rounded text-[10px] transition"
                                        >
                                          Tolak
                                        </button>
                                      </td>
                                    </tr>
                                  ))
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                      {/* SUB TAB: PROSES_PAYROLL */}
                      {simSubTab === 'PROSES_PAYROLL' && simUser.role === 'Admin' && (
                        <div className="space-y-6">
                          <div className="border-b pb-3">
                            <h3 className="text-base font-bold text-slate-900">💸 Sirkulasi &amp; Kalkulasi Payroll</h3>
                            <p className="text-xs text-slate-500 mt-0.5">Sistem memadukan komisi bonus, potongan telat, lembur, dan memvalidasi rincian slip.</p>
                          </div>

                          <form onSubmit={handleProcessPayrollSubmit} className="border border-slate-200 p-5 rounded-2xl bg-slate-50/40 space-y-4 max-w-2xl">
                            <h4 className="font-bold text-slate-800 text-xs pb-1 border-b">Pembuatan Slip Gaji Baru</h4>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-slate-500 font-semibold mb-1">Pilih Karyawan Penerima</label>
                                <select
                                  value={payrollEmpSelect}
                                  onChange={(e) => setPayrollEmpSelect(e.target.value)}
                                  className="w-full border rounded-xl p-2 bg-white text-xs outline-none"
                                >
                                  {database.karyawan.map(e => (
                                    <option key={e.id} value={e.id}>
                                      {e.id} - {e.nama} ({e.jabatan})
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div>
                                <label className="block text-slate-500 font-semibold mb-1">Pilih Bulan Pembayaran</label>
                                <input
                                  type="month"
                                  value={payrollMonthSelect}
                                  onChange={(e) => setPayrollMonthSelect(e.target.value)}
                                  className="w-full border rounded-xl p-2 bg-white text-xs outline-none font-bold"
                                />
                              </div>

                              <div>
                                <label className="block text-slate-500 font-semibold mb-1">Bonus Tambahan (Rp)</label>
                                <input
                                  type="number"
                                  value={payrollBonusInput}
                                  onChange={(e) => setPayrollBonusInput(Number(e.target.value))}
                                  className="w-full border rounded-xl p-2 bg-white text-xs outline-none font-mono font-bold"
                                />
                              </div>

                              <div>
                                <label className="block text-slate-500 font-semibold mb-1">Komparatif Lembur (Rp)</label>
                                <input
                                  type="number"
                                  value={payrollLemburInput}
                                  onChange={(e) => setPayrollLemburInput(Number(e.target.value))}
                                  className="w-full border rounded-xl p-2 bg-white text-xs outline-none font-mono font-bold"
                                />
                              </div>
                            </div>

                            <button
                              type="submit"
                              className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-4 py-2 text-xs rounded-xl transition"
                            >
                              Kalkulasikan &amp; Simpan Slip
                            </button>

                            {payrollMessage && (
                              <div className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] leading-relaxed rounded-xl p-3 mt-4">
                                ✔️ {payrollMessage}
                              </div>
                            )}
                          </form>

                          {/* Historical payroll list */}
                          <div className="pt-4">
                            <h4 className="font-bold text-slate-800 text-xs mb-3">Histori Penerbitan Payroll Se-Sistem</h4>
                            <div className="border border-slate-200 rounded-xl overflow-hidden">
                              <table className="w-full text-left text-xs bg-white">
                                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] border-b">
                                  <tr>
                                    <th className="px-4 py-2">Invoice Gaji</th>
                                    <th className="px-4 py-2">Penerima</th>
                                    <th className="px-4 py-2 text-center">Bulan</th>
                                    <th className="px-4 py-2 text-right">Pot. Late</th>
                                    <th className="px-4 py-2 text-right">Bonus/Lembur</th>
                                    <th className="px-4 py-2 text-right">Total Netto</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y text-[11px] text-slate-600 bg-white">
                                  {database.payroll.length === 0 ? (
                                    <tr>
                                      <td colSpan={6} className="text-center p-4 italic text-slate-400">Belum ada slip gaji diterbitkan.</td>
                                    </tr>
                                  ) : (
                                    database.payroll.map(item => (
                                      <tr key={item.id} className="hover:bg-slate-50">
                                        <td className="px-4 py-2.5 font-bold font-mono">{item.id}</td>
                                        <td className="px-4 py-2.5 font-bold text-slate-800">{item.nama}</td>
                                        <td className="px-4 py-2.5 text-center font-bold text-teal-850">{item.bulan}</td>
                                        <td className="px-4 py-2.5 text-right font-mono text-rose-600 font-semibold">
                                          - Rp {item.potonganTerlambat.toLocaleString('id-ID')}
                                        </td>
                                        <td className="px-4 py-2.5 text-right font-mono text-emerald-600 font-semibold">
                                          + Rp {(item.bonus + item.uangLembur).toLocaleString('id-ID')}
                                        </td>
                                        <td className="px-4 py-2.5 text-right font-bold text-teal-800 font-mono bg-teal-50/10">
                                          Rp {item.totalGaji.toLocaleString('id-ID')}
                                        </td>
                                      </tr>
                                    ))
                                  )}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* SUB TAB: LAPORAN */}
                      {simSubTab === 'LAPORAN' && simUser.role === 'Admin' && (
                        <div className="space-y-6">
                          <div className="border-b pb-3">
                            <h3 className="text-base font-bold text-slate-900">📊 Laporan &amp; Rekapitulasi Statistik</h3>
                            <p className="text-xs text-slate-500 mt-0.5">Tinjauan grafis keuangan anggaran internal korporasi.</p>
                          </div>

                          {/* Quick Stats Grid */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="border border-slate-200 bg-teal-50/25 rounded-2xl p-4 text-center ring-1 ring-teal-500/5">
                              <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Dana Anggaran Gaji</span>
                              <strong className="text-base block text-teal-800 mt-1 font-mono font-bold">
                                Rp {sumTotalSalaryPaid.toLocaleString('id-ID')}
                              </strong>
                            </div>

                            <div className="border border-slate-200 bg-rose-50/25 rounded-2xl p-4 text-center ring-1 ring-rose-500/5">
                              <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Total Sanksi Denda</span>
                              <strong className="text-base block text-rose-800 mt-1 font-mono font-bold">
                                Rp {sumTotalLatePenalties.toLocaleString('id-ID')}
                              </strong>
                            </div>

                            <div className="border border-slate-200 bg-violet-50/25 rounded-2xl p-4 text-center ring-1 ring-violet-500/5">
                              <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Pengajuan Cuti</span>
                              <strong className="text-base block text-violet-800 mt-1 font-mono font-bold">
                                {totalCutiSubmitted} Permohonan
                              </strong>
                            </div>
                          </div>

                          {/* Detail analytical logs */}
                          <div className="space-y-4 pt-2">
                            <h4 className="font-bold text-slate-800 text-xs border-b pb-1.5 flex items-center gap-1.5">
                              📁 Log Status Seluruh Kehadiran Absensi
                            </h4>

                            <div className="border border-slate-200 rounded-xl overflow-hidden max-h-[300px] overflow-y-auto">
                              <table className="w-full text-left text-xs bg-white">
                                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] border-b sticky top-0">
                                  <tr>
                                    <th className="px-4 py-2">Nama Karyawan</th>
                                    <th className="px-4 py-2">Hari / Tanggal</th>
                                    <th className="px-4 py-2 text-center">Masuk - Pulang</th>
                                    <th className="px-4 py-2 text-center">Late (Menit)</th>
                                    <th className="px-4 py-2 text-right">Potongan</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y text-[11px] text-slate-600">
                                  {database.absensi.length === 0 ? (
                                    <tr>
                                      <td colSpan={5} className="text-center p-4 italic text-slate-400">Belum ada absen terekam harian.</td>
                                    </tr>
                                  ) : (
                                    database.absensi.map(item => (
                                      <tr key={item.id} className="hover:bg-slate-50">
                                        <td className="px-4 py-2.5 font-bold text-slate-800">{item.nama}</td>
                                        <td className="px-4 py-2.5">{item.tanggal}</td>
                                        <td className="px-4 py-2.5 text-center font-mono">{item.jamMasuk} s/d {item.jamPulang}</td>
                                        <td className="px-4 py-2.5 text-center font-mono font-bold text-rose-600">{item.terlambatMenit} mnt</td>
                                        <td className="px-4 py-2.5 text-right font-bold text-rose-600">Rp {item.potonganTerlambat.toLocaleString('id-ID')}</td>
                                      </tr>
                                    ))
                                  )}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </div>
                      )}

                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: PRODUCT REQUIREMENT DOCUMENT (PRD) */}
        {/* ========================================================= */}
        {activeMasterTab === 'PRD' && (
          <div className="border border-slate-200 bg-white rounded-3xl p-8 shadow-xs max-w-4xl mx-auto">
            <PRDViewer />
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: APP SCRIPT SOURCE CODE */}
        {/* ========================================================= */}
        {activeMasterTab === 'CODE' && (
          <div className="border border-slate-200 bg-white rounded-3xl p-8 shadow-xs max-w-5xl mx-auto">
            <CodeViewer />
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 4: LIVE GOOGLE SHEETS DB SATELLITE ENGINE */}
        {/* ========================================================= */}
        {activeMasterTab === 'SHEETS' && (
          <div className="border border-slate-200 bg-white rounded-3xl p-8 shadow-xs max-w-6xl mx-auto">
            <SheetsGrid database={database} onReset={handleResetDB} />
          </div>
        )}

      </main>

      {/* Footer Disclaimer */}
      <footer className="bg-slate-900 text-slate-400 py-6 border-t border-slate-800 px-6 shrink-0 text-center text-xs">
        <p>© 2026 Portal HRM Builder Google Workspace. Semua sistem asinkron berjalan lancar tanpa error.</p>
        <p className="text-[10px] text-slate-500 mt-1">Dibuat untuk diintegrasikan secara instan pada platform Google Sheets &amp; Google Apps Script.</p>
      </footer>
    </div>
  );
}
