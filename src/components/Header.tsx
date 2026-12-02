import React from 'react';
import {
  CloudOff,
  Download,
  RefreshCw,
  Settings,
  Wifi,
  WifiOff,
} from 'lucide-react';

interface HeaderProps {
  isOnline: boolean;
  isSyncing: boolean;
  pendingCount: number;
  isScriptConfigured: boolean;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onSyncNow: () => void;
  onOpenSettings: () => void;
  onInstallClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  isOnline,
  isSyncing,
  pendingCount,
  isScriptConfigured,
  isInstallable,
  isInstalled,
  isIOS,
  onSyncNow,
  onOpenSettings,
  onInstallClick,
}) => {
  return (
    <div className="relative md:sticky md:top-0 z-30">
      {/* Semarak Merah Putih top bar accent */}
      <div className="h-1 w-full bg-[#C8102E]" aria-hidden="true" />

      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between gap-3">
          {/* Brand Identity */}
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-xl bg-[#C8102E] flex items-center justify-center shrink-0 shadow-xs"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 36 36"
                className="w-6 h-6"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M7 15.5L9.2 9H26.8L29 15.5"
                  stroke="#FFFFFF"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M7 15.5C7 17.5 8.5 19 10.3 19C12.1 19 13.5 17.5 13.5 15.5C13.5 17.5 15 19 16.8 19H19.2C21 19 22.5 17.5 22.5 15.5C22.5 17.5 23.9 19 25.7 19C27.5 19 29 17.5 29 15.5"
                  stroke="#FFFFFF"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M10 19V27H26V19"
                  stroke="#FFFFFF"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <rect x="15.5" y="21.5" width="5" height="5.5" rx="0.8" fill="#FFFFFF" />
              </svg>
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-[#0F172A] leading-tight truncate">
                Gebyar Semarak Merah Putih
              </h1>
              <p className="text-xs text-slate-600 leading-snug truncate">
                Pendataan &amp; Direktori Pelaku Usaha Kabupaten Bengkulu Tengah
              </p>
            </div>
          </div>

          {/* Right Controls: Connectivity Status + Install + Settings */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Connection Status Indicator (Explicit icon + text) */}
            <div
              role="status"
              aria-live="polite"
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 border ${
                isSyncing
                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                  : isOnline
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
            >
              {isSyncing ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0" />
                  <span>Menyinkronkan...</span>
                </>
              ) : isOnline ? (
                <>
                  <Wifi className="w-3.5 h-3.5 shrink-0" />
                  <span>Online</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5 shrink-0" />
                  <span>Mode Offline</span>
                </>
              )}
            </div>

            {/* Install PWA quick action when prompt available or on iOS */}
            {!isInstalled && (isInstallable || isIOS) && (
              <button
                type="button"
                onClick={onInstallClick}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-2.5 sm:px-3 py-2 rounded-lg text-xs font-semibold text-[#C8102E] bg-red-50 hover:bg-red-100 border border-red-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                title="Pasang aplikasi ke layar utama HP untuk penggunaan mode blankspot"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Pasang di HP</span>
                <span className="sm:hidden">Pasang</span>
              </button>
            )}

            {/* Settings Gear Button (44x44px touch target) */}
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Pengaturan Aplikasi dan Kesiapan Blankspot"
              title="Pengaturan & Kesiapan Blankspot"
              className="relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-700 hover:text-[#0F172A] hover:bg-slate-100 active:bg-slate-200 transition-colors cursor-pointer"
            >
              <Settings className="w-5 h-5" />
              {!isScriptConfigured && (
                <span
                  className="absolute top-2 right-2 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white"
                  aria-label="URL Spreadsheet belum dikonfigurasi"
                />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Pending Offline Queue Banner */}
      {pendingCount > 0 && (
        <div
          role="region"
          aria-label="Status Antrean Offline"
          className="bg-amber-50 border-b border-amber-200"
        >
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-amber-950">
              <CloudOff className="w-4 h-4 text-amber-700 shrink-0" />
              <span className="tabular-nums">
                <strong>{pendingCount} data</strong> tersimpan di perangkat, menunggu sinyal
              </span>
            </div>
            <button
              type="button"
              onClick={onSyncNow}
              disabled={!isOnline || isSyncing}
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isOnline && !isSyncing
                  ? 'bg-[#C8102E] text-white hover:bg-[#A50D26] active:scale-[0.98] cursor-pointer'
                  : 'bg-amber-200/70 text-amber-800/70 cursor-not-allowed'
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Menyinkronkan...' : 'Sinkronkan Sekarang'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
