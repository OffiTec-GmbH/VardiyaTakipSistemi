export type Calisan = {
  id: number;
  ad: string;
  soyad: string;
  olusturmaTarihi: string; // ISO datetime
};

export type VardiyaPlani = {
  /** 0 = Pazar ... 6 = Cumartesi */
  calismaGunleri: number[];
  baslangicSaati: string; // "07:30"
  bitisSaati: string; // "17:00"
  /** Ondalik saat: 1.25 => 75 dakika */
  molaSuresi: number;
};

export type VardiyaKaydi = {
  id: number;
  calisanId: number;
  tarih: string; // "2026-08-12"
  girisSaati: string; // "07:30"
  cikisSaati: string; // "12:00"
};

export const VARSAYILAN_PLAN: VardiyaPlani = {
  calismaGunleri: [1, 2, 3, 4, 5],
  baslangicSaati: "08:00",
  bitisSaati: "18:00",
  molaSuresi: 1,
};
