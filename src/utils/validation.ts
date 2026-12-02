import {
  MAX_TAHUN_USAHA,
  MIN_TAHUN_USAHA,
  PLACEHOLDER_GOOGLE_SCRIPT_URL,
} from '../config';
import type { UmkmFormErrors, UmkmFormValues } from '../types';

export function validateField(
  field: keyof UmkmFormErrors,
  values: UmkmFormValues
): string | undefined {
  switch (field) {
    case 'namaResponden': {
      const trimmed = values.namaResponden.trim();
      if (!trimmed) {
        return 'Nama responden wajib diisi.';
      }
      if (trimmed.length < 3) {
        return 'Nama responden minimal 3 karakter.';
      }
      return undefined;
    }

    case 'namaPelakuUsaha': {
      const effective = values.samaDenganResponden
        ? values.namaResponden.trim()
        : values.namaPelakuUsaha.trim();
      if (!effective) {
        return 'Nama pelaku usaha atau nama brand wajib diisi.';
      }
      if (effective.length < 2) {
        return 'Nama pelaku usaha minimal 2 karakter.';
      }
      return undefined;
    }

    case 'jenisUsaha': {
      if (!values.jenisUsaha) {
        return 'Silakan pilih jenis usaha.';
      }
      return undefined;
    }

    case 'jenisUsahaLainnya': {
      if (values.jenisUsaha === 'Lainnya') {
        const trimmed = values.jenisUsahaLainnya.trim();
        if (!trimmed) {
          return 'Tuliskan jenis usaha Anda secara manual.';
        }
        if (trimmed.length < 2) {
          return 'Jenis usaha minimal 2 karakter.';
        }
      }
      return undefined;
    }

    case 'tahunMulaiUsaha': {
      const raw = values.tahunMulaiUsaha.trim();
      if (!raw) {
        return 'Tahun mulai usaha wajib diisi.';
      }
      if (!/^\d{4}$/.test(raw)) {
        return 'Masukkan tepat 4 digit angka tahun (contoh: 2021).';
      }
      const year = Number(raw);
      if (year < MIN_TAHUN_USAHA || year > MAX_TAHUN_USAHA) {
        return `Tahun mulai usaha harus antara ${MIN_TAHUN_USAHA} sampai ${MAX_TAHUN_USAHA}.`;
      }
      return undefined;
    }

    case 'asalDomisili': {
      if (!values.asalDomisili) {
        return 'Silakan pilih asal domisili.';
      }
      return undefined;
    }

    case 'asalDomisiliLuar': {
      if (values.asalDomisili === 'Luar Bengkulu Tengah') {
        const trimmed = values.asalDomisiliLuar.trim();
        if (!trimmed) {
          return 'Tuliskan nama Kabupaten atau Kota asal.';
        }
        if (trimmed.length < 3) {
          return 'Nama Kabupaten/Kota asal minimal 3 karakter.';
        }
      }
      return undefined;
    }

    case 'noHp': {
      const raw = values.noHp.trim();
      if (!raw) {
        return 'Nomor HP / WhatsApp wajib diisi.';
      }
      if (!/^\d+$/.test(raw)) {
        return 'Nomor HP hanya boleh berisi angka tanpa spasi atau simbol.';
      }
      if (!raw.startsWith('08') && !raw.startsWith('628')) {
        return 'Nomor HP harus diawali dengan "08" atau "628".';
      }
      if (raw.length < 10 || raw.length > 15) {
        return 'Panjang nomor HP harus antara 10 hingga 15 digit.';
      }
      return undefined;
    }

    case 'nik': {
      const raw = values.nik.trim();
      if (!raw) {
        return 'NIK wajib diisi.';
      }
      if (!/^\d+$/.test(raw)) {
        return 'NIK hanya boleh berisi angka.';
      }
      if (raw.length !== 16) {
        return `NIK harus tepat 16 digit angka (saat ini ${raw.length}/16 digit).`;
      }
      return undefined;
    }

    default:
      return undefined;
  }
}

export function validateAllFields(values: UmkmFormValues): UmkmFormErrors {
  const fields: Array<keyof UmkmFormErrors> = [
    'namaResponden',
    'namaPelakuUsaha',
    'jenisUsaha',
    'jenisUsahaLainnya',
    'tahunMulaiUsaha',
    'asalDomisili',
    'asalDomisiliLuar',
    'noHp',
    'nik',
  ];

  const errors: UmkmFormErrors = {};
  for (const field of fields) {
    const err = validateField(field, values);
    if (err) {
      errors[field] = err;
    }
  }
  return errors;
}

export function maskNik(nik: string): string {
  const clean = (nik || '').replace(/\D/g, '');
  if (clean.length <= 4) {
    return '************' + clean;
  }
  return '************' + clean.slice(-4);
}

export function isValidScriptUrl(url: string): boolean {
  const trimmed = (url || '').trim();
  if (!trimmed || trimmed === PLACEHOLDER_GOOGLE_SCRIPT_URL) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function generateClientId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `umkm-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function formatWaktuIndonesia(isoDate: string): string {
  try {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) {
      return isoDate;
    }
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return isoDate;
  }
}
