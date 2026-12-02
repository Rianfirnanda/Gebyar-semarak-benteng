import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Lock,
  Send,
  ShieldCheck,
  WifiOff,
} from 'lucide-react';
import {
  ASAL_DOMISILI_OPTIONS,
  JENIS_USAHA_OPTIONS,
  MAX_TAHUN_USAHA,
  MIN_TAHUN_USAHA,
} from '../config';
import type { UmkmFormErrors, UmkmFormValues, UmkmRecord } from '../types';
import {
  generateClientId,
  validateAllFields,
  validateField,
} from '../utils/validation';

interface RegistrationFormProps {
  isOnline: boolean;
  isSubmitting: boolean;
  totalSynced: number;
  totalPending: number;
  onSubmitRecord: (record: UmkmRecord) => Promise<void>;
}

const INITIAL_VALUES: UmkmFormValues = {
  namaResponden: '',
  samaDenganResponden: false,
  namaPelakuUsaha: '',
  jenisUsaha: '',
  jenisUsahaLainnya: '',
  tahunMulaiUsaha: '',
  asalDomisili: '',
  asalDomisiliLuar: '',
  noHp: '',
  nik: '',
};

export const RegistrationForm: React.FC<RegistrationFormProps> = ({
  isOnline,
  isSubmitting,
  totalSynced,
  totalPending,
  onSubmitRecord,
}) => {
  const [values, setValues] = useState<UmkmFormValues>(INITIAL_VALUES);
  const [touched, setTouched] = useState<Partial<Record<keyof UmkmFormErrors, boolean>>>({});
  const [errors, setErrors] = useState<UmkmFormErrors>({});

  const formRef = useRef<HTMLFormElement>(null);

  const updateValue = <K extends keyof UmkmFormValues>(
    field: K,
    nextVal: UmkmFormValues[K]
  ) => {
    setValues((prev) => {
      const updated: UmkmFormValues = {
        ...prev,
        [field]: nextVal,
      };

      // Keep Nama Pelaku Usaha synced when checkbox is active
      if (field === 'namaResponden' && prev.samaDenganResponden) {
        updated.namaPelakuUsaha = String(nextVal);
      }
      if (field === 'samaDenganResponden') {
        if (nextVal === true) {
          updated.namaPelakuUsaha = prev.namaResponden;
        }
      }
      if (field === 'jenisUsaha' && nextVal !== 'Lainnya') {
        updated.jenisUsahaLainnya = '';
      }
      if (field === 'asalDomisili' && nextVal !== 'Luar Bengkulu Tengah') {
        updated.asalDomisiliLuar = '';
      }

      // Real-time validation for touched fields (or immediately for NIK/No HP/Tahun while typing)
      setErrors((prevErrors) => {
        const nextErrors = { ...prevErrors };
        const fieldsToRevalidate: Array<keyof UmkmFormErrors> = [];

        if (field !== 'samaDenganResponden') {
          fieldsToRevalidate.push(field as keyof UmkmFormErrors);
        }
        if (field === 'namaResponden' || field === 'samaDenganResponden') {
          fieldsToRevalidate.push('namaPelakuUsaha');
        }
        if (field === 'jenisUsaha') {
          fieldsToRevalidate.push('jenisUsahaLainnya');
        }
        if (field === 'asalDomisili') {
          fieldsToRevalidate.push('asalDomisiliLuar');
        }

        for (const f of fieldsToRevalidate) {
          if (touched[f] || prevErrors[f] || f === 'nik' || f === 'noHp') {
            const msg = validateField(f, updated);
            if (msg) {
              nextErrors[f] = msg;
            } else {
              delete nextErrors[f];
            }
          }
        }
        return nextErrors;
      });

      return updated;
    });
  };

  const handleBlur = (field: keyof UmkmFormErrors) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const err = validateField(field, values);
    setErrors((prev) => {
      const next = { ...prev };
      if (err) {
        next[field] = err;
      } else {
        delete next[field];
      }
      return next;
    });
  };

  const handleNumericChange = (
    field: 'tahunMulaiUsaha' | 'noHp' | 'nik',
    rawValue: string,
    maxLen: number
  ) => {
    // Allow user to type freely while stripping spaces/hyphens cleanly for mobile ease
    const digitsOnly = rawValue.replace(/\D/g, '').slice(0, maxLen);
    setTouched((prev) => ({ ...prev, [field]: true }));
    updateValue(field, digitsOnly);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const allErrors = validateAllFields(values);
    setErrors(allErrors);
    setTouched({
      namaResponden: true,
      namaPelakuUsaha: true,
      jenisUsaha: true,
      jenisUsahaLainnya: true,
      tahunMulaiUsaha: true,
      asalDomisili: true,
      asalDomisiliLuar: true,
      noHp: true,
      nik: true,
    });

    const firstErrorKey = Object.keys(allErrors)[0] as keyof UmkmFormErrors | undefined;
    if (firstErrorKey) {
      const el = formRef.current?.querySelector<HTMLElement>(
        `[name="${firstErrorKey}"]`
      );
      if (el) {
        el.focus();
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    const finalJenisUsaha =
      values.jenisUsaha === 'Lainnya'
        ? `Lainnya: ${values.jenisUsahaLainnya.trim()}`
        : values.jenisUsaha;

    const finalAsalDomisili =
      values.asalDomisili === 'Luar Bengkulu Tengah'
        ? `Luar Bengkulu Tengah (${values.asalDomisiliLuar.trim()})`
        : values.asalDomisili;

    const payload: UmkmRecord = {
      clientId: generateClientId(),
      waktuInput: new Date().toISOString(),
      namaResponden: values.namaResponden.trim(),
      namaPelakuUsaha: (values.samaDenganResponden
        ? values.namaResponden
        : values.namaPelakuUsaha
      ).trim(),
      jenisUsaha: finalJenisUsaha,
      tahunMulaiUsaha: Number(values.tahunMulaiUsaha.trim()),
      asalDomisili: finalAsalDomisili,
      noHp: values.noHp.trim(),
      nik: values.nik.trim(),
    };

    await onSubmitRecord(payload);

    // Reset form cleanly after submit completes
    setValues(INITIAL_VALUES);
    setTouched({});
    setErrors({});
  };

  const nikLength = values.nik.length;
  const nikComplete = nikLength === 16 && !errors.nik;
  const totalLocal = totalSynced + totalPending;

  const inputBaseClass =
    'w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-white border text-sm sm:text-[15px] text-[#0F172A] placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2';

  const getFieldBorderClass = (hasError: boolean) =>
    hasError
      ? 'border-red-500 focus:border-red-600 focus:ring-red-500/20'
      : 'border-slate-300 focus:border-[#C8102E] focus:ring-[#C8102E]/15';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Main Form Column */}
      <section className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 sm:p-7">
        <div className="pb-5 mb-6 border-b border-slate-100">
          <h2 className="text-lg sm:text-xl font-bold text-[#0F172A] tracking-tight">
            Formulir Pendataan Pelaku Usaha
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Lengkapi seluruh 7 kolom di bawah ini. Formulir tetap dapat dikirim meskipun
            perangkat sedang berada di lokasi tanpa sinyal.
          </p>
        </div>

        <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* 1. Nama Responden */}
          <div>
            <label
              htmlFor="namaResponden"
              className="block text-sm font-semibold text-[#0F172A] mb-1.5"
            >
              1. Nama Responden <span className="text-[#C8102E]">*</span>
            </label>
            <input
              id="namaResponden"
              name="namaResponden"
              type="text"
              autoComplete="name"
              placeholder="Contoh: Budi Santoso"
              value={values.namaResponden}
              onChange={(e) => updateValue('namaResponden', e.target.value)}
              onBlur={() => handleBlur('namaResponden')}
              aria-invalid={Boolean(errors.namaResponden)}
              className={`${inputBaseClass} ${getFieldBorderClass(
                Boolean(errors.namaResponden)
              )}`}
            />
            {errors.namaResponden && (
              <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.namaResponden}</span>
              </p>
            )}
          </div>

          {/* 2. Nama Pelaku Usaha / Nama Brand + Checkbox */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 mb-1.5">
              <label
                htmlFor="namaPelakuUsaha"
                className="block text-sm font-semibold text-[#0F172A]"
              >
                2. Nama Pelaku Usaha / Nama Brand <span className="text-[#C8102E]">*</span>
              </label>

              <label
                htmlFor="samaDenganResponden"
                className="inline-flex items-center gap-2 min-h-[36px] text-xs sm:text-sm font-medium text-slate-700 cursor-pointer select-none"
              >
                <input
                  id="samaDenganResponden"
                  type="checkbox"
                  checked={values.samaDenganResponden}
                  onChange={(e) =>
                    updateValue('samaDenganResponden', e.target.checked)
                  }
                  className="w-4 h-4 rounded border-slate-300 text-[#C8102E] accent-[#C8102E] cursor-pointer"
                />
                <span>Sama dengan Nama Responden</span>
              </label>
            </div>

            <input
              id="namaPelakuUsaha"
              name="namaPelakuUsaha"
              type="text"
              placeholder="Contoh: Keripik Pisang Raflesia"
              value={
                values.samaDenganResponden
                  ? values.namaResponden
                  : values.namaPelakuUsaha
              }
              readOnly={values.samaDenganResponden}
              onChange={(e) => updateValue('namaPelakuUsaha', e.target.value)}
              onBlur={() => handleBlur('namaPelakuUsaha')}
              aria-invalid={Boolean(errors.namaPelakuUsaha)}
              className={`${inputBaseClass} ${getFieldBorderClass(
                Boolean(errors.namaPelakuUsaha)
              )} ${
                values.samaDenganResponden
                  ? 'bg-slate-50 text-slate-600 cursor-not-allowed'
                  : ''
              }`}
            />
            {errors.namaPelakuUsaha && (
              <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.namaPelakuUsaha}</span>
              </p>
            )}
          </div>

          {/* 3 & 4 Row on Tablet/Desktop: Jenis Usaha + Tahun Mulai Usaha */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5">
            {/* 3. Jenis Usaha */}
            <div className="sm:col-span-7">
              <label
                htmlFor="jenisUsaha"
                className="block text-sm font-semibold text-[#0F172A] mb-1.5"
              >
                3. Jenis Usaha <span className="text-[#C8102E]">*</span>
              </label>
              <select
                id="jenisUsaha"
                name="jenisUsaha"
                value={values.jenisUsaha}
                onChange={(e) => updateValue('jenisUsaha', e.target.value)}
                onBlur={() => handleBlur('jenisUsaha')}
                aria-invalid={Boolean(errors.jenisUsaha)}
                className={`${inputBaseClass} ${getFieldBorderClass(
                  Boolean(errors.jenisUsaha)
                )}`}
              >
                <option value="">-- Pilih Jenis Usaha --</option>
                {JENIS_USAHA_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              {errors.jenisUsaha && (
                <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.jenisUsaha}</span>
                </p>
              )}
            </div>

            {/* 4. Tahun Mulai Usaha */}
            <div className="sm:col-span-5">
              <label
                htmlFor="tahunMulaiUsaha"
                className="block text-sm font-semibold text-[#0F172A] mb-1.5"
              >
                4. Tahun Mulai Usaha <span className="text-[#C8102E]">*</span>
              </label>
              <input
                id="tahunMulaiUsaha"
                name="tahunMulaiUsaha"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={4}
                placeholder={`${MIN_TAHUN_USAHA} - ${MAX_TAHUN_USAHA}`}
                value={values.tahunMulaiUsaha}
                onChange={(e) =>
                  handleNumericChange('tahunMulaiUsaha', e.target.value, 4)
                }
                onBlur={() => handleBlur('tahunMulaiUsaha')}
                aria-invalid={Boolean(errors.tahunMulaiUsaha)}
                className={`${inputBaseClass} tabular-nums ${getFieldBorderClass(
                  Boolean(errors.tahunMulaiUsaha)
                )}`}
              />
              {errors.tahunMulaiUsaha && (
                <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.tahunMulaiUsaha}</span>
                </p>
              )}
            </div>
          </div>

          {/* Conditional: Jenis Usaha Lainnya */}
          {values.jenisUsaha === 'Lainnya' && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <label
                htmlFor="jenisUsahaLainnya"
                className="block text-sm font-semibold text-[#0F172A] mb-1.5"
              >
                Tuliskan Jenis Usaha Lainnya <span className="text-[#C8102E]">*</span>
              </label>
              <input
                id="jenisUsahaLainnya"
                name="jenisUsahaLainnya"
                type="text"
                placeholder="Contoh: Bengkel Motor / Fotokopi & ATK"
                value={values.jenisUsahaLainnya}
                onChange={(e) => updateValue('jenisUsahaLainnya', e.target.value)}
                onBlur={() => handleBlur('jenisUsahaLainnya')}
                aria-invalid={Boolean(errors.jenisUsahaLainnya)}
                className={`${inputBaseClass} ${getFieldBorderClass(
                  Boolean(errors.jenisUsahaLainnya)
                )}`}
              />
              {errors.jenisUsahaLainnya && (
                <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.jenisUsahaLainnya}</span>
                </p>
              )}
            </div>
          )}

          {/* 5. Asal Domisili */}
          <div>
            <label
              htmlFor="asalDomisili"
              className="block text-sm font-semibold text-[#0F172A] mb-1.5"
            >
              5. Asal Domisili <span className="text-[#C8102E]">*</span>
            </label>
            <select
              id="asalDomisili"
              name="asalDomisili"
              value={values.asalDomisili}
              onChange={(e) => updateValue('asalDomisili', e.target.value)}
              onBlur={() => handleBlur('asalDomisili')}
              aria-invalid={Boolean(errors.asalDomisili)}
              className={`${inputBaseClass} ${getFieldBorderClass(
                Boolean(errors.asalDomisili)
              )}`}
            >
              <option value="">-- Pilih Kecamatan di Bengkulu Tengah --</option>
              {ASAL_DOMISILI_OPTIONS.map((kec) => (
                <option key={kec} value={kec}>
                  {kec === 'Luar Bengkulu Tengah' ? kec : `Kecamatan ${kec}`}
                </option>
              ))}
            </select>
            {errors.asalDomisili && (
              <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.asalDomisili}</span>
              </p>
            )}
          </div>

          {/* Conditional: Luar Bengkulu Tengah */}
          {values.asalDomisili === 'Luar Bengkulu Tengah' && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <label
                htmlFor="asalDomisiliLuar"
                className="block text-sm font-semibold text-[#0F172A] mb-1.5"
              >
                Kabupaten / Kota Asal <span className="text-[#C8102E]">*</span>
              </label>
              <input
                id="asalDomisiliLuar"
                name="asalDomisiliLuar"
                type="text"
                placeholder="Contoh: Kota Bengkulu / Kab. Kepahiang"
                value={values.asalDomisiliLuar}
                onChange={(e) => updateValue('asalDomisiliLuar', e.target.value)}
                onBlur={() => handleBlur('asalDomisiliLuar')}
                aria-invalid={Boolean(errors.asalDomisiliLuar)}
                className={`${inputBaseClass} ${getFieldBorderClass(
                  Boolean(errors.asalDomisiliLuar)
                )}`}
              />
              {errors.asalDomisiliLuar && (
                <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.asalDomisiliLuar}</span>
                </p>
              )}
            </div>
          )}

          {/* 6 & 7: No HP + NIK */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* 6. No HP / WhatsApp */}
            <div>
              <label
                htmlFor="noHp"
                className="block text-sm font-semibold text-[#0F172A] mb-1.5"
              >
                6. No HP / WhatsApp <span className="text-[#C8102E]">*</span>
              </label>
              <input
                id="noHp"
                name="noHp"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                maxLength={15}
                placeholder="08xxxxxxxxxx atau 628xxxxxxxxxx"
                value={values.noHp}
                onChange={(e) => handleNumericChange('noHp', e.target.value, 15)}
                onBlur={() => handleBlur('noHp')}
                aria-invalid={Boolean(errors.noHp)}
                className={`${inputBaseClass} tabular-nums ${getFieldBorderClass(
                  Boolean(errors.noHp)
                )}`}
              />
              {errors.noHp ? (
                <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.noHp}</span>
                </p>
              ) : (
                <p className="mt-1.5 text-xs text-slate-500">
                  Hanya angka, 10–15 digit, diawali 08 atau 628.
                </p>
              )}
            </div>

            {/* 7. NIK (16 digit) */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="nik"
                  className="block text-sm font-semibold text-[#0F172A]"
                >
                  7. NIK <span className="text-[#C8102E]">*</span>
                </label>
                <span
                  className={`text-xs font-semibold tabular-nums ${
                    nikComplete
                      ? 'text-emerald-700'
                      : nikLength > 0
                        ? 'text-amber-700'
                        : 'text-slate-500'
                  }`}
                >
                  {nikLength}/16 digit
                </span>
              </div>
              <input
                id="nik"
                name="nik"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={16}
                placeholder="16 digit Nomor Induk Kependudukan"
                value={values.nik}
                onChange={(e) => handleNumericChange('nik', e.target.value, 16)}
                onBlur={() => handleBlur('nik')}
                aria-invalid={Boolean(errors.nik)}
                className={`${inputBaseClass} tabular-nums tracking-wide ${getFieldBorderClass(
                  Boolean(errors.nik)
                )}`}
              />
              {errors.nik ? (
                <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.nik}</span>
                </p>
              ) : (
                <p className="mt-1.5 text-xs text-slate-500 flex items-center gap-1">
                  {nikComplete ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="text-emerald-700 font-medium">
                        Format NIK 16 digit lengkap.
                      </span>
                    </>
                  ) : (
                    <span>Wajib tepat 16 digit angka sesuai KTP.</span>
                  )}
                </p>
              )}
            </div>
          </div>

          {/* Submit CTA */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-[#C8102E] hover:bg-[#A50D26] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-sm sm:text-base flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Memproses Data...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Kirim Data Usaha</span>
                </>
              )}
            </button>

            {/* Mandatory Privacy Note */}
            <div className="mt-4 flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed">
              <Lock className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
              <p>
                Data NIK dan No HP dijaga kerahasiaannya dan hanya digunakan untuk
                keperluan pendataan panitia Gebyar Semarak Merah Putih Bengkulu Tengah.
              </p>
            </div>
          </div>
        </form>
      </section>

      {/* Right Info Panel (Stacks cleanly below on mobile, 4 cols on desktop) */}
      <aside className="lg:col-span-4 space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h3 className="text-sm font-bold text-[#0F172A]">
            Ringkasan Pendataan Perangkat Ini
          </h3>
          <div className="mt-4 grid grid-cols-3 lg:grid-cols-1 gap-3">
            <div className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-100 flex flex-col lg:flex-row lg:items-center lg:justify-between">
              <span className="text-xs text-slate-600">Total Tercatat</span>
              <span className="text-xl font-bold text-[#0F172A] tabular-nums mt-0.5 lg:mt-0">
                {totalLocal}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-100 flex flex-col lg:flex-row lg:items-center lg:justify-between">
              <span className="text-xs text-emerald-800">Tersinkron</span>
              <span className="text-xl font-bold text-emerald-700 tabular-nums mt-0.5 lg:mt-0">
                {totalSynced}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-100 flex flex-col lg:flex-row lg:items-center lg:justify-between">
              <span className="text-xs text-amber-900">Antrean Lokal</span>
              <span className="text-xl font-bold text-amber-800 tabular-nums mt-0.5 lg:mt-0">
                {totalPending}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
            {isOnline ? (
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <WifiOff className="w-4 h-4 text-amber-600 shrink-0" />
            )}
            <span>
              {isOnline
                ? 'Mode Online Aktif'
                : 'Mode Offline / Blankspot Aktif'}
            </span>
          </div>
          <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
            {isOnline
              ? 'Data yang dikirim akan langsung diteruskan ke Google Spreadsheet. Jika sinyal tiba-tiba putus, data otomatis diamankan di antrean perangkat.'
              : 'Tidak ada koneksi internet. Anda tetap dapat menginput data pelaku usaha sebanyak mungkin — semua data aman tersimpan di perangkat dan akan otomatis terkirim saat sinyal kembali.'}
          </p>
        </div>
      </aside>
    </div>
  );
};
