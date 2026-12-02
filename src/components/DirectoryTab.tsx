import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Filter,
  MapPin,
  PlusCircle,
  Search,
  Store,
  X,
} from 'lucide-react';
import { ASAL_DOMISILI_OPTIONS, JENIS_USAHA_OPTIONS } from '../config';
import type { UmkmRecord } from '../types';

interface DirectoryTabProps {
  syncedRecords: UmkmRecord[];
  pendingQueue: UmkmRecord[];
  onGoToRegister: () => void;
}

interface DirectoryItem {
  clientId: string;
  waktuInput: string;
  namaPelakuUsaha: string;
  jenisUsaha: string;
  tahunMulaiUsaha: number;
  asalDomisili: string;
  status: 'synced' | 'pending';
}

export const DirectoryTab: React.FC<DirectoryTabProps> = ({
  syncedRecords,
  pendingQueue,
  onGoToRegister,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedJenis, setSelectedJenis] = useState('');
  const [selectedDomisili, setSelectedDomisili] = useState('');

  // STRICT PRIVACY: Strip NIK and No HP completely before rendering in Directory
  const directoryItems = useMemo<DirectoryItem[]>(() => {
    const pendingMapped: DirectoryItem[] = pendingQueue.map((item) => ({
      clientId: item.clientId,
      waktuInput: item.waktuInput,
      namaPelakuUsaha: item.namaPelakuUsaha,
      jenisUsaha: item.jenisUsaha,
      tahunMulaiUsaha: item.tahunMulaiUsaha,
      asalDomisili: item.asalDomisili,
      status: 'pending',
    }));

    const syncedMapped: DirectoryItem[] = syncedRecords.map((item) => ({
      clientId: item.clientId,
      waktuInput: item.waktuInput,
      namaPelakuUsaha: item.namaPelakuUsaha,
      jenisUsaha: item.jenisUsaha,
      tahunMulaiUsaha: item.tahunMulaiUsaha,
      asalDomisili: item.asalDomisili,
      status: 'synced',
    }));

    return [...pendingMapped, ...syncedMapped].sort((a, b) =>
      b.waktuInput.localeCompare(a.waktuInput)
    );
  }, [pendingQueue, syncedRecords]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return directoryItems.filter((item) => {
      if (q) {
        const hay = `${item.namaPelakuUsaha} ${item.jenisUsaha} ${item.asalDomisili} ${item.tahunMulaiUsaha}`.toLowerCase();
        if (!hay.includes(q)) {
          return false;
        }
      }

      if (selectedJenis) {
        if (selectedJenis === 'Lainnya') {
          const isStandard = (JENIS_USAHA_OPTIONS as readonly string[])
            .filter((o) => o !== 'Lainnya')
            .includes(item.jenisUsaha);
          if (isStandard) return false;
        } else if (item.jenisUsaha !== selectedJenis) {
          return false;
        }
      }

      if (selectedDomisili) {
        if (selectedDomisili === 'Luar Bengkulu Tengah') {
          if (!item.asalDomisili.startsWith('Luar Bengkulu Tengah')) {
            return false;
          }
        } else if (item.asalDomisili !== selectedDomisili) {
          return false;
        }
      }

      return true;
    });
  }, [directoryItems, searchQuery, selectedJenis, selectedDomisili]);

  const hasActiveFilter = Boolean(searchQuery || selectedJenis || selectedDomisili);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedJenis('');
    setSelectedDomisili('');
  };

  return (
    <section className="space-y-5">
      {/* Search & Filter Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#0F172A] tracking-tight">
              Direktori Pelaku Usaha Peserta
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 tabular-nums">
              Menampilkan {filteredItems.length} dari {directoryItems.length} pelaku usaha
              tercatat. Data pribadi (NIK &amp; No HP) disembunyikan.
            </p>
          </div>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 self-start sm:self-auto min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset Filter</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Bar */}
          <div className="md:col-span-5 relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama usaha, bidang, atau kecamatan..."
              aria-label="Cari pelaku usaha"
              className="w-full min-h-[44px] pl-10 pr-3.5 py-2 rounded-xl bg-white border border-slate-300 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#C8102E] focus:ring-2 focus:ring-[#C8102E]/15"
            />
          </div>

          {/* Filter Jenis Usaha */}
          <div className="md:col-span-4 relative">
            <Filter
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <select
              value={selectedJenis}
              onChange={(e) => setSelectedJenis(e.target.value)}
              aria-label="Filter berdasarkan jenis usaha"
              className="w-full min-h-[44px] pl-10 pr-3 py-2 rounded-xl bg-white border border-slate-300 text-sm text-[#0F172A] focus:outline-none focus:border-[#C8102E] focus:ring-2 focus:ring-[#C8102E]/15"
            >
              <option value="">Semua Jenis Usaha</option>
              {JENIS_USAHA_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Asal Domisili */}
          <div className="md:col-span-3 relative">
            <MapPin
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <select
              value={selectedDomisili}
              onChange={(e) => setSelectedDomisili(e.target.value)}
              aria-label="Filter berdasarkan asal domisili"
              className="w-full min-h-[44px] pl-10 pr-3 py-2 rounded-xl bg-white border border-slate-300 text-sm text-[#0F172A] focus:outline-none focus:border-[#C8102E] focus:ring-2 focus:ring-[#C8102E]/15"
            >
              <option value="">Semua Domisili</option>
              {ASAL_DOMISILI_OPTIONS.map((kec) => (
                <option key={kec} value={kec}>
                  {kec}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Empty State vs Directory Grid */}
      {directoryItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <Store className="w-6 h-6" />
          </div>
          <h3 className="mt-4 text-base font-bold text-[#0F172A]">
            Belum Ada Pelaku Usaha Terdaftar
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
            Mulai lakukan pendataan pelaku usaha melalui formulir pendaftaran. Data yang
            diinput akan langsung muncul di direktori ini.
          </p>
          <button
            type="button"
            onClick={onGoToRegister}
            className="mt-5 inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#C8102E] hover:bg-[#A50D26] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Daftarkan Usaha Pertama</span>
          </button>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
          <p className="text-sm font-semibold text-[#0F172A]">
            Tidak ada pelaku usaha yang cocok dengan pencarian atau filter.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-3 inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold text-[#C8102E] bg-red-50 hover:bg-red-100 transition-colors cursor-pointer"
          >
            Tampilkan Semua Peserta
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map((item) => (
            <article
              key={item.clientId}
              className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-3.5"
            >
              <div>
                <h3 className="text-base font-bold text-[#0F172A] leading-snug">
                  {item.namaPelakuUsaha}
                </h3>

                {/* Clean unboxed metadata separated typographically */}
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-slate-600">
                  <span className="font-medium text-slate-800">{item.jenisUsaha}</span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className="tabular-nums">Mulai {item.tahunMulaiUsaha}</span>
                </div>

                <p className="mt-1 text-xs sm:text-sm text-slate-600">
                  Domisili:{' '}
                  <span className="font-medium text-slate-800">{item.asalDomisili}</span>
                </p>
              </div>

              {/* Status line (icon + explicit label, never hue-only) */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                {item.status === 'synced' ? (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Tersinkron</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-amber-800">
                    <Clock className="w-4 h-4 shrink-0" />
                    <span>Lokal - Menunggu Sinyal</span>
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
