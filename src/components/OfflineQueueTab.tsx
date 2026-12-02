import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  RefreshCw,
  Trash2,
  WifiOff,
} from 'lucide-react';
import type { UmkmRecord } from '../types';
import { formatWaktuIndonesia, maskNik } from '../utils/validation';

interface OfflineQueueTabProps {
  pendingQueue: UmkmRecord[];
  syncedCount: number;
  isOnline: boolean;
  isSyncing: boolean;
  onSyncAll: () => void;
  onExportCsv: () => void;
  onDeletePendingItem: (clientId: string) => void;
}

export const OfflineQueueTab: React.FC<OfflineQueueTabProps> = ({
  pendingQueue,
  syncedCount,
  isOnline,
  isSyncing,
  onSyncAll,
  onExportCsv,
  onDeletePendingItem,
}) => {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const totalAllLocal = pendingQueue.length + syncedCount;

  return (
    <section className="space-y-5">
      {/* Queue Summary & Primary Actions */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#0F172A] tracking-tight">
              Antrean Sinkronisasi &amp; Cadangan Data
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 tabular-nums">
              {pendingQueue.length > 0
                ? `${pendingQueue.length} data menunggu pengiriman ke Google Spreadsheet (${syncedCount} data sudah tersinkron).`
                : `Semua data di perangkat telah tersinkron (${syncedCount} data tersimpan lokal).`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onSyncAll}
              disabled={!isOnline || isSyncing || pendingQueue.length === 0}
              className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                isOnline && !isSyncing && pendingQueue.length > 0
                  ? 'bg-[#C8102E] hover:bg-[#A50D26] text-white cursor-pointer'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Menyinkronkan...' : 'Sinkronkan Semua'}</span>
            </button>

            <button
              type="button"
              onClick={onExportCsv}
              disabled={totalAllLocal === 0}
              className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors whitespace-nowrap ${
                totalAllLocal > 0
                  ? 'bg-white border-slate-300 text-[#0F172A] hover:bg-slate-50 active:bg-slate-100 cursor-pointer'
                  : 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Download className="w-4 h-4" />
              <span>Export Backup CSV</span>
            </button>
          </div>
        </div>

        {/* Offline / Backup Assurance Note */}
        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-600">
          <span>
            Tombol <strong>Export Backup CSV</strong> bekerja 100% tanpa internet untuk
            mengunduh seluruh data lokal (antrean + tersinkron) ke memori HP.
          </span>
          {!isOnline && pendingQueue.length > 0 && (
            <span className="inline-flex items-center gap-1.5 font-semibold text-amber-800 shrink-0">
              <WifiOff className="w-3.5 h-3.5" />
              <span>Menunggu koneksi internet kembali</span>
            </span>
          )}
        </div>
      </div>

      {/* Pending List or Empty State */}
      {pendingQueue.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="mt-4 text-base font-bold text-[#0F172A]">
            Tidak Ada Antrean Menunggu
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
            {syncedCount > 0
              ? 'Seluruh data yang pernah diinput telah berhasil dikirim ke Google Spreadsheet. Anda tetap dapat mengunduh cadangan CSV kapan saja.'
              : 'Saat formulir dikirim dalam kondisi offline atau sinyal tidak stabil, data akan otomatis tersimpan di sini hingga internet tersedia.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {pendingQueue.map((item, idx) => (
            <article
              key={item.clientId}
              className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs font-semibold text-amber-800">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span className="tabular-nums">
                      Antrean #{idx + 1} · {formatWaktuIndonesia(item.waktuInput)}
                    </span>
                  </div>
                  <h3 className="mt-1 text-base font-bold text-[#0F172A] truncate">
                    {item.namaPelakuUsaha}
                  </h3>
                  <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
                    Responden: <span className="text-slate-800 font-medium">{item.namaResponden}</span>
                  </p>
                </div>

                {/* Inline safe delete confirmation (no window.confirm) */}
                <div className="shrink-0">
                  {confirmDeleteId === item.clientId ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onDeletePendingItem(item.clientId);
                          setConfirmDeleteId(null);
                        }}
                        className="min-h-[36px] px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
                      >
                        Yakin Hapus
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[36px] px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.clientId)}
                      disabled={isSyncing}
                      aria-label={`Hapus antrean ${item.namaPelakuUsaha}`}
                      className="inline-flex items-center gap-1 min-h-[38px] px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-40 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Hapus</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-600">
                <div>
                  <span className="text-slate-500">Jenis Usaha: </span>
                  <span className="font-medium text-slate-800">{item.jenisUsaha}</span>
                </div>
                <div>
                  <span className="text-slate-500">Domisili: </span>
                  <span className="font-medium text-slate-800">
                    {item.asalDomisili} ({item.tahunMulaiUsaha})
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">NIK (Tersensor): </span>
                  <span className="font-mono font-semibold text-slate-800 tabular-nums">
                    {maskNik(item.nik)}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
