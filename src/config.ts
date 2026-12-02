export const DEFAULT_GOOGLE_SCRIPT_URL = 'MASUKKAN_URL_WEB_APP_APPS_SCRIPT_DISINI';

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
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = JSON.parse(e.postData.contents);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      'Client ID', 'Waktu Input', 'Nama Responden', 'Nama Pelaku Usaha',
      'Jenis Usaha', 'Tahun Mulai Usaha', 'Asal Domisili', 'No HP / WA', 'NIK'
    ]);
  }

  sheet.appendRow([
    data.clientId || '',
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
}`;
