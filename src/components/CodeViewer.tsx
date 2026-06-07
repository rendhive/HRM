import React, { useState } from 'react';
import { KODE_GS, INDEX_HTML, HOW_TO_USE_GAS } from '../data/googleAppsScriptCode';
import { Copy, Check, ExternalLink, Settings, Database, FileCode } from 'lucide-react';

export default function CodeViewer() {
  const [activeSubTab, setActiveSubTab] = useState<'kode' | 'index' | 'pemasangan'>('kode');
  const [copied, setCopied] = useState<boolean>(false);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getCodeText = () => {
    if (activeSubTab === 'kode') return KODE_GS;
    if (activeSubTab === 'index') return INDEX_HTML;
    return HOW_TO_USE_GAS;
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <span className="bg-amber-50 text-amber-800 text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider">
          Source Code Deployable
        </span>
        <h2 className="text-xl font-bold text-slate-900 mt-1 tracking-tight">Korelasional File Google Apps Script Sempurna</h2>
        <p className="text-xs text-slate-500 mt-1">
          Salin dan tempelkan langsung kode di bawah ini pada Google Apps Script Editor Anda yang terhubung dengan Google Spreadsheet.
        </p>
      </div>

      {/* Sub tabs selector */}
      <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-3">
        <button
          onClick={() => setActiveSubTab('kode')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
            activeSubTab === 'kode'
              ? 'bg-teal-600 text-white shadow-sm'
              : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-100'
          }`}
        >
          📄 Kode.gs (Core Backend)
        </button>
        <button
          onClick={() => setActiveSubTab('index')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
            activeSubTab === 'index'
              ? 'bg-teal-600 text-white shadow-sm'
              : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-100'
          }`}
        >
          🌐 Index.html (User Portal Frontend)
        </button>
        <button
          onClick={() => setActiveSubTab('pemasangan')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
            activeSubTab === 'pemasangan'
              ? 'bg-teal-600 text-white shadow-sm'
              : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-100'
          }`}
        >
          🔧 Panduan Pemasangan & DB
        </button>
      </div>

      {/* Info Warning */}
      <div className="p-4 bg-amber-50/50 border border-amber-200/50 rounded-xl space-y-1 text-xs text-amber-900">
        <p className="font-semibold flex items-center gap-1.5">
          <span>⚠️</span> Aturan Penggunaan Web App:
        </p>
        <p className="leading-relaxed">
          Semua kode dirancang self-contained, bersih, tanpa error, dan menyajikan integrasi data tabular. Di Apps Script, pastikan Anda menamai file HTML persis dengan nama <code className="bg-amber-100 px-1 py-0.5 rounded font-mono font-bold">Index</code> (kasus sensitif).
        </p>
      </div>

      {/* Actual Viewport */}
      {activeSubTab !== 'pemasangan' ? (
        <div className="relative border border-slate-200 rounded-2xl overflow-hidden bg-slate-900 text-slate-100 shadow-sm">
          {/* Code Header Bar */}
          <div className="bg-slate-800 text-slate-400 px-4 py-2 flex justify-between items-center text-xs font-mono select-none">
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-rose-500 rounded-full inline-block"></span>
              <span className="w-2.5 h-2.5 bg-amber-500 rounded-full inline-block"></span>
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full inline-block"></span>
              <span className="ml-2 font-semibold">
                {activeSubTab === 'kode' ? 'Kode.gs' : 'Index.html'}
              </span>
            </span>
            <button
              onClick={() => handleCopy(getCodeText())}
              className="bg-slate-700 hover:bg-slate-600 text-slate-100 hover:text-white px-3 py-1.5 rounded-lg transition font-sans font-semibold flex items-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Tersalin!' : 'Salin Kode'}
            </button>
          </div>

          {/* Actual Code Area */}
          <div className="p-4 max-h-[500px] overflow-y-auto overflow-x-auto text-xs font-mono text-left leading-relaxed">
            <pre className="whitespace-pre-scroll select-all">{getCodeText()}</pre>
          </div>
        </div>
      ) : (
        <div className="border border-slate-200 bg-white rounded-2xl p-6 text-sm text-slate-700 space-y-6">
          <div className="prose text-xs text-slate-600 space-y-4">
            <h3 className="text-base font-bold text-slate-950 flex items-center gap-2 mb-3">
              <Database className="w-5 h-5 text-teal-600" /> Panduan Sinkronisasi Database Google Spreadsheet
            </h3>
            
            <div className="space-y-4 text-xs leading-relaxed">
              <div className="flex gap-3">
                <span className="w-5 h-5 rounded-full bg-teal-100 text-teal-800 font-bold flex items-center justify-center shrink-0">1</span>
                <div>
                  <h4 className="font-bold text-slate-800 mb-0.5 text-xs">Buat Spreadsheet Baru</h4>
                  <p>Buka spreadsheet kosong di akun Google Drive Anda. Beri nama file, misalnya <strong>Database HRM Karyawan</strong>.</p>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="w-5 h-5 rounded-full bg-teal-100 text-teal-800 font-bold flex items-center justify-center shrink-0">2</span>
                <div>
                  <h4 className="font-bold text-slate-800 mb-0.5 text-xs">Akses Apps Script Editor</h4>
                  <p>Pada bar menu Spreadsheet utama, navigasikan ke menu <strong>Extensions (Ekstensi)</strong> kemudian pilih <strong>Apps Script</strong>.</p>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="w-5 h-5 rounded-full bg-teal-100 text-teal-800 font-bold flex items-center justify-center shrink-0">3</span>
                <div>
                  <h4 className="font-bold text-slate-800 mb-0.5 text-xs">Paste Kode & Sediakan File Index</h4>
                  <p>Masukkan tulisan file <strong>Kode.gs</strong> ke dalam editor skrip bawaan. Lalu klik ikon <strong className="text-teal-600 font-bold">+</strong>, buat file HTML baru bernama <strong>Index</strong>, sisipkan kode <strong>Index.html</strong> kesini.</p>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="w-5 h-5 rounded-full bg-teal-100 text-teal-800 font-bold flex items-center justify-center shrink-0">4</span>
                <div>
                  <h4 className="font-bold text-slate-800 mb-0.5 text-xs">Otorisasi & Inisialisasi Otomatis</h4>
                  <p>Kembali ke file <code className="bg-slate-50 px-1 py-0.5 rounded text-teal-700">Kode.gs</code>. Pada menu bar, pilih fungsi <strong className="text-slate-800">initDatabase</strong> kemudian klik <strong>Run</strong>. Izinkan perizinan dokumen (Otorisasi). Spreadsheet akan seketika mengisi lembar data secara otomatis.</p>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="w-5 h-5 rounded-full bg-teal-100 text-teal-800 font-bold flex items-center justify-center shrink-0">5</span>
                <div>
                  <h4 className="font-bold text-slate-800 mb-0.5 text-xs">Deploy Sebagai Aplikasi Web</h4>
                  <p>Klik tombol <strong>Deploy</strong> di kanan atas, pilih <strong>New Deployment</strong>. Set pengakses web sebagai <strong>"Anyone"</strong> dan eksekusi sebagai <strong>"Me"</strong>. Salin link tautan web app tersebut!</p>
                </div>
              </div>
            </div>
            
            <div className="border-t border-slate-100 pt-4 flex justify-between items-center">
              <span className="text-xs text-slate-450 italic">Spreadsheet database ter-inisialisasi otomatis tanpa merumitkan user</span>
              <button 
                onClick={() => handleCopy(HOW_TO_USE_GAS)} 
                className="bg-slate-50 text-slate-700 hover:bg-slate-100 border text-xs px-3 py-1.5 rounded-xl transition font-semibold flex items-center gap-1.5"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                Salin Panduan Cetak
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
