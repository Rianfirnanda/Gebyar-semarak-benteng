import {
  DEFAULT_GOOGLE_SCRIPT_URL,
  PLACEHOLDER_GOOGLE_SCRIPT_URL,
  STORAGE_KEYS,
} from '../config';
import type { UmkmRecord } from '../types';

function readJsonArray<T>(key: string): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function writeJsonArray<T>(key: string, items: T[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // Storage quota exceeded or private mode fallback
  }
}

export function loadPendingQueue(): UmkmRecord[] {
  return readJsonArray<UmkmRecord>(STORAGE_KEYS.PENDING_QUEUE);
}

export function savePendingQueue(records: UmkmRecord[]): void {
  writeJsonArray(STORAGE_KEYS.PENDING_QUEUE, records);
}

export function loadSyncedRecords(): UmkmRecord[] {
  return readJsonArray<UmkmRecord>(STORAGE_KEYS.SYNCED_RECORDS);
}

export function saveSyncedRecords(records: UmkmRecord[]): void {
  writeJsonArray(STORAGE_KEYS.SYNCED_RECORDS, records);
}

export function loadScriptUrl(): string {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEYS.SCRIPT_URL)?.trim();
    if (saved && saved !== PLACEHOLDER_GOOGLE_SCRIPT_URL) {
      return saved;
    }
    return DEFAULT_GOOGLE_SCRIPT_URL;
  } catch {
    return DEFAULT_GOOGLE_SCRIPT_URL;
  }
}

export function saveScriptUrl(url: string): void {
  try {
    const trimmed = url.trim();
    if (!trimmed) {
      window.localStorage.removeItem(STORAGE_KEYS.SCRIPT_URL);
    } else {
      window.localStorage.setItem(STORAGE_KEYS.SCRIPT_URL, trimmed);
    }
  } catch {
    // Ignore storage write error
  }
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function formatNumericTextForExcel(value: string): string {
  // Prefix with formula string syntax so Excel/Sheets never converts 16-digit NIK
  // into scientific notation or strips leading zeros from phone numbers.
  const safe = String(value ?? '').replace(/"/g, '""');
  return `"=""${safe}"""`;
}

export function exportAllRecordsToCsv(
  pendingQueue: UmkmRecord[],
  syncedRecords: UmkmRecord[]
): number {
  const combined: Array<UmkmRecord & { statusSinkronisasi: string }> = [
    ...pendingQueue.map((item) => ({
      ...item,
      statusSinkronisasi: 'Lokal - Menunggu Sinyal',
    })),
    ...syncedRecords.map((item) => ({
      ...item,
      statusSinkronisasi: 'Tersinkron',
    })),
  ];

  if (combined.length === 0) {
    return 0;
  }

  const headers = [
    'Client ID',
    'Waktu Input',
    'Status Sinkronisasi',
    'Nama Responden',
    'Nama Pelaku Usaha / Brand',
    'Jenis Usaha',
    'Tahun Mulai Usaha',
    'Asal Domisili',
    'No HP / WhatsApp',
    'NIK',
  ];

  const rows = combined.map((item) =>
    [
      escapeCsvCell(item.clientId),
      escapeCsvCell(item.waktuInput),
      escapeCsvCell(item.statusSinkronisasi),
      escapeCsvCell(item.namaResponden),
      escapeCsvCell(item.namaPelakuUsaha),
      escapeCsvCell(item.jenisUsaha),
      escapeCsvCell(item.tahunMulaiUsaha),
      escapeCsvCell(item.asalDomisili),
      formatNumericTextForExcel(item.noHp),
      formatNumericTextForExcel(item.nik),
    ].join(',')
  );

  // Add UTF-8 BOM for clean rendering in Excel / WPS / Sheets on mobile devices
  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
  const now = new Date();
  const stamp = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
    '-',
    String(now.getHours()).padStart(2, '0'),
    String(now.getMinutes()).padStart(2, '0'),
  ].join('');
  const filename = `backup-umkm-benteng-${stamp}.csv`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });

  // On mobile WebView / Capacitor, prefer native file share sheet if supported
  try {
    const nav = window.navigator as Navigator & {
      canShare?: (data: ShareData) => boolean;
    };
    if (typeof File !== 'undefined' && nav.share && nav.canShare) {
      const file = new File([blob], filename, { type: 'text/csv;charset=utf-8' });
      if (nav.canShare({ files: [file] })) {
        void nav
          .share({
            title: 'Backup Data UMKM Bengkulu Tengah',
            text: `Cadangan data pelaku usaha (${combined.length} data).`,
            files: [file],
          })
          .catch(() => {
            // User canceled share dialog
          });
        return combined.length;
      }
    }
  } catch {
    // Fall back to direct anchor download below
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return combined.length;
}
