export const PLACEHOLDER_GOOGLE_SCRIPT_URL =
  'MASUKKAN_URL_WEB_APP_APPS_SCRIPT_DISINI';

export const DEFAULT_GOOGLE_SCRIPT_URL =
  (import.meta.env.VITE_GOOGLE_SCRIPT_URL || '').trim() ||
  'https://script.google.com/macros/s/AKfycbxTDFWHUu9hW3B_s07KxHvqggOAQa8ZBUfmo-XWAN4aYZW8EwI78-LeklQTFXIe9th_PA/exec';

export const STORAGE_KEYS = {
  PENDING_QUEUE: 'umkm_pending_queue',
  SYNCED_RECORDS: 'umkm_synced_records',
  SCRIPT_URL: 'umkm_google_script_url',
} as const;

export const JENIS_USAHA_OPTIONS = [
  'Kuliner / Makanan & Minuman',
  'Kerajinan / Kriya',
  'Fashion / Konveksi',
  'Pertanian & Perkebunan',
  'Perdagangan / Retail',
  'Jasa',
  'Lainnya',
] as const;

export const ASAL_DOMISILI_OPTIONS = [
  'Karang Tinggi',
  'Talang Empat',
  'Pondok Kelapa',
  'Pematang Tiga',
  'Pagar Jati',
  'Taba Penanjung',
  'Merigi Kelindang',
  'Merigi Sakti',
  'Pondok Kubang',
  'Bang Haji',
  'Semidang Lagan',
  'Luar Bengkulu Tengah',
] as const;

export const MIN_TAHUN_USAHA = 1950;
export const MAX_TAHUN_USAHA = 2026;

export const REQUEST_TIMEOUT_MS = 10_000;
export const SYNC_ITEM_DELAY_MS = 500;

export const GOOGLE_APPS_SCRIPT_SNIPPET = `function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data = JSON.parse(e.postData.contents);

    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        'Client ID', 'Waktu Input', 'Nama Responden', 'Nama Pelaku Usaha',
        'Jenis Usaha', 'Tahun Mulai Usaha', 'Asal Domisili', 'No HP / WA', 'NIK'
      ]);
    }

    // Cegah duplikasi jika sinkronisasi ulang terjadi saat sinyal tidak stabil
    var clientId = String(data.clientId || '');
    if (clientId && sheet.getLastRow() > 1) {
      var existingIds = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues();
      for (var i = 0; i < existingIds.length; i++) {
        if (String(existingIds[i][0]) === clientId) {
          return ContentService
            .createTextOutput(JSON.stringify({ status: 'duplicate_ignored' }))
            .setMimeType(ContentService.MimeType.JSON);
        }
      }
    }

    sheet.appendRow([
      clientId,
      data.waktuInput || new Date().toISOString(),
      data.namaResponden || '',
      data.namaPelakuUsaha || '',
      data.jenisUsaha || '',
      data.tahunMulaiUsaha || '',
      data.asalDomisili || '',
      "'" + (data.noHp || ''),
      "'" + (data.nik || '')
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'ok' }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ready', app: 'UMKM Benteng' }))
    .setMimeType(ContentService.MimeType.JSON);
}`;
