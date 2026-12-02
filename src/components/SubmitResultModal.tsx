import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  PlusCircle,
  Settings,
  WifiOff,
  X,
} from 'lucide-react';
import type { SubmitModalState } from '../types';
import { maskNik } from '../utils/validation';

interface SubmitResultModalProps {
  modalState: SubmitModalState | null;
  onClose: () => void;
  onOpenSettings: () => void;
}

export const SubmitResultModal: React.FC<SubmitResultModalProps> = ({
  modalState,
  onClose,
  onOpenSettings,
}) => {
  if (!modalState) return null;

  const { kind, record } = modalState;

  const config = {
    synced: {
      icon: <CheckCircle2 className="w-7 h-7 text-emerald-600" />,
      iconBg: 'bg-emerald-50',
      title: 'Data Usaha Berhasil Terkirim',
      description:
        'Data pelaku usaha telah tersimpan di Google Spreadsheet dan tercatat pada direktori perangkat ini.',
    },
    offline: {
      icon: <WifiOff className="w-7 h-7 text-amber-700" />,
      iconBg: 'bg-amber-50',
      title: 'Tersimpan dalam Mode Offline',
      description:
        'Tersimpan dalam Mode Offline. Data akan otomatis masuk ke Spreadsheet saat internet tersedia.',
    },
    unstable: {
      icon: <AlertTriangle className="w-7 h-7 text-amber-700" />,
      iconBg: 'bg-amber-50',
      title: 'Sinyal Tidak Stabil',
      description:
        'Sinyal Tidak Stabil: Data Disimpan di Perangkat & Akan Otomatis Terkirim Saat Online.',
    },
    unconfigured: {
      icon: <Settings className="w-7 h-7 text-amber-700" />,
      iconBg: 'bg-amber-50',
      title: 'Disimpan di Antrean Lokal',
      description:
        'URL Google Apps Script belum dikonfigurasi. Data Anda aman disimpan di antrean perangkat dan siap dikirim segera setelah URL diatur.',
    },
  }[kind];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className={`w-12 h-12 rounded-2xl ${config.iconBg} flex items-center justify-center shrink-0`}>
              {config.icon}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup ringkasan"
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <h3
            id="submit-modal-title"
            className="mt-4 text-lg font-bold text-[#0F172A] leading-snug"
          >
            {config.title}
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            {config.description}
          </p>

          {/* Ringkasan Data (NIK tersensor menjadi ************1234) */}
          <div className="mt-5 rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-2 text-xs sm:text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Nama Usaha</span>
              <span className="font-semibold text-[#0F172A] text-right">
                {record.namaPelakuUsaha}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Responden</span>
              <span className="font-medium text-slate-800 text-right">
                {record.namaResponden}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Jenis Usaha</span>
              <span className="font-medium text-slate-800 text-right">
                {record.jenisUsaha}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Tahun Mulai</span>
              <span className="font-medium text-slate-800 tabular-nums text-right">
                {record.tahunMulaiUsaha}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-slate-500">Asal Domisili</span>
              <span className="font-medium text-slate-800 text-right">
                {record.asalDomisili}
              </span>
            </div>
            <div className="pt-2 border-t border-slate-200 flex justify-between gap-3">
              <span className="text-slate-500">NIK (Tersensor)</span>
              <span className="font-mono font-semibold text-[#0F172A] tabular-nums text-right">
                {maskNik(record.nik)}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 flex flex-col gap-2.5">
            {kind === 'unconfigured' && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSettings();
                }}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Settings className="w-4 h-4" />
                <span>Atur URL Google Apps Script</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#C8102E] hover:bg-[#A50D26] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Daftarkan Usaha Lainnya</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
