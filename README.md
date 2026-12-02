# Direktori Pelaku Usaha - Gebyar Semarak Merah Putih Bengkulu Tengah

Aplikasi **Mobile Android (Capacitor APK)** dan **Progressive Web App (PWA)** untuk pendataan & direktori pelaku usaha UMKM Kabupaten Bengkulu Tengah. Dirancang berjalan penuh dalam kondisi **Online**, **Offline**, maupun **Blankspot Total** dengan sinkronisasi otomatis ke Google Spreadsheet saat sinyal kembali tersedia.

---

## Cara Install Versi Mobile di HP

### 1. Install File APK Android Otomatis dari Repository (GitHub Actions)
Repository ini sudah dilengkapi project native Android (`android/`) dan alur build otomatis (`.github/workflows/build-android-apk.yml`):
1. Push repository ini ke GitHub.
2. Buka tab **Actions** → pilih workflow **Build Android APK (UMKM Benteng)** (atau klik **Run workflow**).
3. Setelah selesai, unduh artifact **`UMKM-Benteng-Mobile-APK`** (`UMKM-Benteng-Mobile.apk`).
4. Salin ke HP Android lalu ketuk file `.apk` untuk langsung memasang aplikasi **UMKM Benteng**.

### 2. Build APK Langsung dari Komputer (Android Studio / Terminal)
Pastikan Node.js 22+ dan Android SDK / JDK 21 tersedia:

```bash
npm install
npm run mobile:apk
```
File APK siap pasang akan dihasilkan di:
`android/app/build/outputs/apk/debug/app-debug.apk`

Atau buka langsung di Android Studio:
```bash
npm run mobile:android
```

### 3. Install Instan via Browser HP (PWA Mode Blankspot)
- **Android (Chrome)**: Buka URL aplikasi → ketuk tombol **"Pasang di HP (Mode Blankspot)"** di bagian atas atau di menu **Pengaturan**.
- **iPhone / iPad (Safari)**: Buka URL aplikasi → ketuk tombol **Bagikan (Share)** → pilih **Tambah ke Layar Utama (Add to Home Screen)**.

---

## Konfigurasi Google Spreadsheet
1. Buka ikon **Pengaturan** (gir) di pojok kanan atas aplikasi.
2. Salin contoh kode `doPost` Google Apps Script yang sudah tersedia di dalam Pengaturan, deploy sebagai **Web App** (Akses: *Anyone / Siapa saja*).
3. Tempel URL Web App tersebut ke kolom **URL Web App Google Apps Script** lalu klik **Simpan URL**.
