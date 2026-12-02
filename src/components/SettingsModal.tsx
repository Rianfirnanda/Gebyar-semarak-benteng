import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  RefreshCw,
  RotateCcw,
  Save,
  Share,
  Smartphone,
  X,
} from 'lucide-react';
import {
  DEFAULT_GOOGLE_SCRIPT_URL,
  GOOGLE_APPS_SCRIPT_SNIPPET,
} from '../config';
import { isValidScriptUrl } from '../utils/validation';

interface SettingsModalProps {
  isOpen: boolean;
  scriptUrl: string;
  isSwActive: boolean;
  isNativeApp: boolean;
  isOnline: boolean;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onClose: () => void;
  onSaveScriptUrl: (url: string) => void;
  onInstallPwa: () => Promise<void>;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  scriptUrl,
  isSwActive,
  isNativeApp,
  isOnline,
  isInstallable,
  isInstalled,
  isIOS,
  onClose,
  onSaveScriptUrl,
  onInstallPwa,
}) => {
  const [urlInput, setUrlInput] = useState(scriptUrl);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [showScriptCode, setShowScriptCode] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setUrlInput(scriptUrl);
      setUrlError(null);
    }
  }, [isOpen, scriptUrl]);

  if (!isOpen) return null;

  const currentUrlValid = isValidScriptUrl(scriptUrl);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (
      trimmed &&
      trimmed !== DEFAULT_GOOGLE_SCRIPT_URL &&
      !isValidScriptUrl(trimmed)
    ) {
      setUrlError(
        'Format URL tidak valid. Pastikan diawali dengan https:// (URL Web App Apps Script).'
      );
      return;
    }
    setUrlError(null);
    onSaveScriptUrl(trimmed || DEFAULT_GOOGLE_SCRIPT_URL);
  };

  const handleReset = () => {
    setUrlInput(DEFAULT_GOOGLE_SCRIPT_URL);
    setUrlError(null);
    onSaveScriptUrl(DEFAULT_GOOGLE_SCRIPT_URL);
  };

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_SNIPPET);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setCopiedCode(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-lg max-h-[90vh] flex flex-col bg-white rounded-t-3xl sm:rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div>
            <h2
              id="settings-modal-title"
              className="text-base sm:text-lg font-bold text-[#0F172A]"
            >
              Pengaturan &amp; Kesiapan Blankspot
            </h2>
            <p className="text-xs text-slate-600">
              Konfigurasi Google Spreadsheet dan status cache offline perangkat.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
          {/* 1. Kesiapan Blankspot Indicator */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-bold text-[#0F172A]">
              Kesiapan Blankspot ({isNativeApp ? 'Aplikasi Mobile' : 'Service Worker'})
            </h3>
            {isSwActive ? (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-emerald-900">
                    Siap digunakan di area blankspot
                  </p>
                  <p className="mt-0.5 text-xs text-emerald-800 leading-relaxed">
                    {isNativeApp
                      ? 'Seluruh aset aplikasi tertanam langsung di dalam aplikasi mobile Android. Dapat dibuka dan digunakan penuh tanpa sinyal.'
                      : 'Aset aplikasi telah tersimpan di cache perangkat. Aplikasi tetap dapat dibuka, di-refresh, dan digunakan penuh saat Mode Pesawat.'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-3">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-amber-950">
                      Sedang menyiapkan cache offline, muat ulang halaman saat ada sinyal
                    </p>
                    <p className="mt-0.5 text-xs text-amber-900 leading-relaxed">
                      Service Worker perlu mengendalikan halaman ini sekali saat online agar
                      cache aktif untuk area tanpa sinyal.
                    </p>
                  </div>
                </div>
                {isOnline && (
                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Muat Ulang Halaman</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* 2. Install PWA (Mode Blankspot) */}
          <div className="space-y-2.5 pt-1 border-t border-slate-100">
            <h3 className="text-sm font-bold text-[#0F172A] pt-3">
              Pasang di HP (Mode Blankspot)
            </h3>

            {isInstalled ? (
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2.5 text-xs sm:text-sm text-slate-700">
                <Smartphone className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Aplikasi sudah terpasang di perangkat dan berjalan dalam Mode Standalone.
                </span>
              </div>
            ) : isInstallable ? (
              <button
                type="button"
                onClick={onInstallPwa}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#C8102E] hover:bg-[#A50D26] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Pasang di HP (Mode Blankspot)</span>
              </button>
            ) : isIOS ? (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-700 space-y-1.5">
                <p className="font-semibold text-[#0F172A] flex items-center gap-1.5">
                  <Share className="w-4 h-4 text-[#C8102E]" />
                  <span>Cara Pasang di iPhone / iPad (Safari):</span>
                </p>
                <ol className="list-decimal list-inside space-y-1 text-xs leading-relaxed">
                  <li>
                    Ketuk tombol <strong>Bagikan (Share)</strong> di bilah bawah Safari.
                  </li>
                  <li>
                    Pilih <strong>Tambah ke Layar Utama (Add to Home Screen)</strong>.
                  </li>
                  <li>
                    Ketuk <strong>Tambah</strong> agar ikon UMKM Benteng muncul di layar
                    utama.
                  </li>
                </ol>
              </div>
            ) : (
              <p className="text-xs text-slate-600 leading-relaxed">
                Gunakan menu browser (ikon titik tiga / tombol Install di bilah alamat) lalu
                pilih <strong>Tambahkan ke Layar Utama / Install App</strong> agar aplikasi
                mudah dibuka langsung di lapangan tanpa sinyal.
              </p>
            )}
          </div>

          {/* 3. Google Apps Script URL Configuration */}
          <form
            onSubmit={handleSave}
            className="space-y-3 pt-4 border-t border-slate-100"
          >
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="google-script-url"
                className="text-sm font-bold text-[#0F172A]"
              >
                URL Web App Google Apps Script
              </label>
              <span
                className={`text-xs font-semibold ${
                  currentUrlValid ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {currentUrlValid ? 'Terhubung' : 'Belum Diatur'}
              </span>
            </div>

            <input
              id="google-script-url"
              type="url"
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                setUrlError(null);
              }}
              placeholder="https://script.google.com/macros/s/.../exec"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm font-mono text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#C8102E] focus:ring-2 focus:ring-[#C8102E]/15"
            />

            {urlError && (
              <p role="alert" className="text-xs font-medium text-red-600">
                {urlError}
              </p>
            )}

            <p className="text-xs text-slate-500 leading-relaxed">
              URL disimpan di memori lokal browser (<code className="font-mono">localStorage</code>)
              sehingga mudah diuji dan diganti panitia tanpa mengubah kode aplikasi.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Simpan URL</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset Default</span>
              </button>
            </div>
          </form>

          {/* Collapsible Apps Script Reference Snippet for Field Admins */}
          <div className="pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowScriptCode((prev) => !prev)}
              className="w-full min-h-[40px] flex items-center justify-between text-xs font-semibold text-slate-700 hover:text-[#0F172A] cursor-pointer"
            >
              <span>Contoh Kode Google Apps Script (doPost)</span>
              {showScriptCode ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>

            {showScriptCode && (
              <div className="mt-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                  <span>
                    Deploy sebagai Web App (Akses: <strong>Anyone / Siapa saja</strong>).
                  </span>
                  <button
                    type="button"
                    onClick={handleCopySnippet}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold cursor-pointer shrink-0"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Salin Kode</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-3 rounded-xl bg-slate-900 text-slate-100 text-[11px] leading-relaxed overflow-x-auto font-mono">
                  {GOOGLE_APPS_SCRIPT_SNIPPET}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
