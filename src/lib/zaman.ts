export const GUNLER = [
  { deger: 1, ad: "Pazartesi", haftaSonu: false },
  { deger: 2, ad: "Salı", haftaSonu: false },
  { deger: 3, ad: "Çarşamba", haftaSonu: false },
  { deger: 4, ad: "Perşembe", haftaSonu: false },
  { deger: 5, ad: "Cuma", haftaSonu: false },
  { deger: 6, ad: "Cumartesi", haftaSonu: true },
  { deger: 0, ad: "Pazar", haftaSonu: true },
];

/** "07:30" -> 450 */
export function saatiDakikayaCevir(saat: string): number {
  const [s, d] = saat.split(":").map(Number);
  if (Number.isNaN(s) || Number.isNaN(d)) return 0;
  return s * 60 + d;
}

/** Iki saat arasindaki sureyi ondalik saat olarak dondurur. Gece yarisini asan vardiyalari destekler. */
export function sureSaat(giris: string, cikis: string): number {
  let fark = saatiDakikayaCevir(cikis) - saatiDakikayaCevir(giris);
  if (fark < 0) fark += 24 * 60;
  return fark / 60;
}

/** Plana gore bir gunluk net vardiya suresi (mola dusulmus). */
export function gunlukNetSaat(baslangic: string, bitis: string, mola: number): number {
  const brut = sureSaat(baslangic, bitis);
  return Math.max(0, brut - (Number.isFinite(mola) ? mola : 0));
}

/** 1.25 -> "1 sa 15 dk" */
export function saatiMetneCevir(ondalikSaat: number): string {
  const toplamDakika = Math.round(ondalikSaat * 60);
  const s = Math.floor(Math.abs(toplamDakika) / 60);
  const d = Math.abs(toplamDakika) % 60;
  const isaret = toplamDakika < 0 ? "-" : "";
  return `${isaret}${s} sa ${d} dk`;
}

/** 4.5 -> "4.5", 4.25 -> "4.25", 300 -> "300" */
export function sayiBicimle(deger: number): string {
  if (!Number.isFinite(deger)) return "0";
  const yuvarli = Math.round(deger * 100) / 100;
  return String(yuvarli);
}

/** "2026-08-12" veya ISO datetime -> "12/8/2026" */
export function tarihBicimle(tarih: string): string {
  if (!tarih) return "-";
  const [y, a, g] = tarih.slice(0, 10).split("-").map(Number);
  if (!y || !a || !g) return tarih;
  return `${g}/${a}/${y}`;
}

/** Yerel saat diliminde "2026-08-12" uretir. */
export function tariheCevir(d: Date): string {
  const y = d.getFullYear();
  const a = String(d.getMonth() + 1).padStart(2, "0");
  const g = String(d.getDate()).padStart(2, "0");
  return `${y}-${a}-${g}`;
}

export function metniTariheCevir(tarih: string): Date | null {
  if (!tarih) return null;
  const [y, a, g] = tarih.slice(0, 10).split("-").map(Number);
  if (!y || !a || !g) return null;
  return new Date(y, a - 1, g);
}

/** Aralikta kalan toplam gun sayisi (iki uc dahil). */
export function toplamGunSayisi(basla: string, bitir: string): number {
  const b = metniTariheCevir(basla);
  const s = metniTariheCevir(bitir);
  if (!b || !s || s < b) return 0;
  return Math.round((s.getTime() - b.getTime()) / 86400000) + 1;
}

/** Aralikta plandaki calisma gunlerine denk gelen gun sayisi. */
export function calismaGunuSayisi(basla: string, bitir: string, calismaGunleri: number[]): number {
  const b = metniTariheCevir(basla);
  const s = metniTariheCevir(bitir);
  if (!b || !s || s < b) return 0;
  let adet = 0;
  const imlec = new Date(b);
  while (imlec <= s) {
    if (calismaGunleri.includes(imlec.getDay())) adet++;
    imlec.setDate(imlec.getDate() + 1);
  }
  return adet;
}

export function tarihAralikta(tarih: string, basla: string, bitir: string): boolean {
  const t = tarih.slice(0, 10);
  if (basla && t < basla) return false;
  if (bitir && t > bitir) return false;
  return true;
}

export function trKucult(metin: string): string {
  return metin.toLocaleLowerCase("tr-TR").trim();
}

export function adSoyadEslesiyor(deger: string, filtre: string): boolean {
  if (!filtre.trim()) return true;
  return trKucult(deger).includes(trKucult(filtre));
}
