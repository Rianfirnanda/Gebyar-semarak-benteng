export interface UmkmRecord {
  clientId: string;
  waktuInput: string;
  namaResponden: string;
  namaPelakuUsaha: string;
  jenisUsaha: string;
  tahunMulaiUsaha: number;
  asalDomisili: string;
  noHp: string;
  nik: string;
}

export interface UmkmFormValues {
  namaResponden: string;
  samaDenganResponden: boolean;
  namaPelakuUsaha: string;
  jenisUsaha: string;
  jenisUsahaLainnya: string;
  tahunMulaiUsaha: string;
  asalDomisili: string;
  asalDomisiliLuar: string;
  noHp: string;
  nik: string;
}

export interface UmkmFormErrors {
  namaResponden?: string;
  namaPelakuUsaha?: string;
  jenisUsaha?: string;
  jenisUsahaLainnya?: string;
  tahunMulaiUsaha?: string;
  asalDomisili?: string;
  asalDomisiliLuar?: string;
  noHp?: string;
  nik?: string;
}

export type TabId = 'pendaftaran' | 'direktori' | 'antrean';

export type SubmitModalKind = 'synced' | 'offline' | 'unstable' | 'unconfigured';

export interface SubmitModalState {
  kind: SubmitModalKind;
  record: UmkmRecord;
}

export interface ToastNotification {
  id: string;
  tone: 'success' | 'warning' | 'error' | 'info';
  message: string;
}
