"use client";

import { useMemo, useState } from "react";
import {
  Alan,
  BosSatir,
  birincilDugme,
  girdiSinifi,
  ikincilDugme,
  Kart,
  OzetKutusu,
  SayfaBasligi,
  Yukleniyor,
} from "@/components/ui";
import {
  useCalisanlar,
  useIstemcide,
  usePdfOlustur,
  useVardiyaKayitlari,
  useVardiyaPlani,
} from "@/lib/depo";
import {
  adSoyadEslesiyor,
  calismaGunuSayisi,
  gunlukNetSaat,
  sayiBicimle,
  sureSaat,
  tarihAralikta,
  tarihBicimle,
  tariheCevir,
  toplamGunSayisi,
} from "@/lib/zaman";

export default function MuhasebeRaporuSayfasi() {
  const istemcide = useIstemcide();

  return (
    <div>
      <SayfaBasligi
        baslik="Muhasebe Raporu"
        aciklama="Seçilen tarih aralığında her çalışanın tamamlaması gereken süre ile fiilen çalıştığı süre karşılaştırılır."
      />
      {/* Varsayilan tarih araligi icinde bulunulan aydir; hydration sonrasi hesaplanir. */}
      {istemcide ? <Rapor /> : <Yukleniyor />}
    </div>
  );
}

function Rapor() {
  const [calisanlar, , calisanlarYuklendi] = useCalisanlar();
  const [kayitlar] = useVardiyaKayitlari();
  const [plan] = useVardiyaPlani();
  const pdfOlustur = usePdfOlustur();

  const [baslangicTarihi, setBaslangicTarihi] = useState(() => {
    const b = new Date();
    return tariheCevir(new Date(b.getFullYear(), b.getMonth(), 1));
  });
  const [bitisTarihi, setBitisTarihi] = useState(() => {
    const b = new Date();
    return tariheCevir(new Date(b.getFullYear(), b.getMonth() + 1, 0));
  });
  const [adFiltre, setAdFiltre] = useState("");
  const [soyadFiltre, setSoyadFiltre] = useState("");
  const [tatilMetin, setTatilMetin] = useState("0");

  const resmiTatilGirilen = Math.max(0, Math.floor(Number(tatilMetin) || 0));

  const hesap = useMemo(() => {
    const toplamGun = toplamGunSayisi(baslangicTarihi, bitisTarihi);
    const planCalismaGunu = calismaGunuSayisi(baslangicTarihi, bitisTarihi, plan.calismaGunleri);
    const resmiTatil = Math.min(resmiTatilGirilen, planCalismaGunu);
    const fiiliCalismaGunu = Math.max(0, planCalismaGunu - resmiTatil);
    const gunlukNet = gunlukNetSaat(plan.baslangicSaati, plan.bitisSaati, plan.molaSuresi);
    const hedefSaat = fiiliCalismaGunu * gunlukNet;
    return { toplamGun, planCalismaGunu, resmiTatil, fiiliCalismaGunu, gunlukNet, hedefSaat };
  }, [baslangicTarihi, bitisTarihi, plan, resmiTatilGirilen]);

  const satirlar = useMemo(() => {
    const { hedefSaat, gunlukNet } = hesap;

    return calisanlar
      .filter(
        (c) => adSoyadEslesiyor(c.ad, adFiltre) && adSoyadEslesiyor(c.soyad, soyadFiltre),
      )
      .map((c) => {
        const toplamSaat = kayitlar
          .filter((k) => k.calisanId === c.id && tarihAralikta(k.tarih, baslangicTarihi, bitisTarihi))
          .reduce((t, k) => t + sureSaat(k.girisSaati, k.cikisSaati), 0);

        const fark = toplamSaat - hedefSaat;
        const eksikSaat = fark < 0 ? -fark : 0;
        const fazlaSaat = fark > 0 ? fark : 0;

        return {
          calisan: c,
          toplamSaat,
          eksikGun: gunlukNet > 0 ? eksikSaat / gunlukNet : 0,
          fazlaGun: gunlukNet > 0 ? fazlaSaat / gunlukNet : 0,
        };
      })
      .sort((a, b) => a.calisan.id - b.calisan.id);
  }, [calisanlar, kayitlar, adFiltre, soyadFiltre, baslangicTarihi, bitisTarihi, hesap]);

  const aralikMetni =
    baslangicTarihi && bitisTarihi
      ? `${tarihBicimle(baslangicTarihi)} - ${tarihBicimle(bitisTarihi)}`
      : "-";

  const gecerliAralik = hesap.toplamGun > 0;

  return (
    <div>
      <Kart className="mb-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Alan etiket="Başlangıç Tarihi">
            <input
              type="date"
              className={girdiSinifi}
              value={baslangicTarihi}
              onChange={(e) => setBaslangicTarihi(e.target.value)}
            />
          </Alan>
          <Alan etiket="Bitiş Tarihi">
            <input
              type="date"
              className={girdiSinifi}
              value={bitisTarihi}
              onChange={(e) => setBitisTarihi(e.target.value)}
            />
          </Alan>
          <Alan etiket="Ad">
            <input
              className={girdiSinifi}
              value={adFiltre}
              onChange={(e) => setAdFiltre(e.target.value)}
              placeholder="Örn. Samet"
            />
          </Alan>
          <Alan etiket="Soyad">
            <input
              className={girdiSinifi}
              value={soyadFiltre}
              onChange={(e) => setSoyadFiltre(e.target.value)}
              placeholder="Örn. Çelik"
            />
          </Alan>
          <Alan etiket="Resmî Tatil (gün)" ipucu="Çalışma gününe denk gelen resmî tatil sayısı">
            <input
              type="number"
              min={0}
              className={girdiSinifi}
              value={tatilMetin}
              onChange={(e) => setTatilMetin(e.target.value)}
            />
          </Alan>
        </div>

        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <button type="button" className={ikincilDugme} onClick={() => setTatilMetin("0")}>
            Tatilleri Sıfırla
          </button>
          <button type="button" className={birincilDugme} onClick={pdfOlustur}>
            PDF Oluştur
          </button>
        </div>
      </Kart>

      <div className="no-print mb-4 grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
        <OzetKutusu etiket="Toplam Gün" deger={`${hesap.toplamGun}`} />
        <OzetKutusu etiket="Çalışma Günü" deger={`${hesap.planCalismaGunu}`} alt="Plana göre" />
        <OzetKutusu etiket="Resmî Tatil" deger={`${hesap.resmiTatil}`} alt="Düşülen gün" />
        <OzetKutusu etiket="Fiili Çalışma Günü" deger={`${hesap.fiiliCalismaGunu}`} />
        <OzetKutusu etiket="Günlük Net Saat" deger={sayiBicimle(hesap.gunlukNet)} alt="Mola düşülmüş" />
        <OzetKutusu etiket="Hedef Saat" deger={sayiBicimle(hesap.hedefSaat)} alt="Kişi başı" />
      </div>

      {!gecerliAralik && (
        <p className="no-print mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Geçerli bir tarih aralığı seçin (bitiş tarihi başlangıçtan önce olamaz).
        </p>
      )}

      <Kart className="yazdirma-alani overflow-x-auto p-0">
        <div className="yalnizca-yazdir mb-3">
          <h2 className="text-lg font-bold">OffiTec — Muhasebe Raporu</h2>
          <p className="text-sm">
            Tarih aralığı: {aralikMetni} · Fiili çalışma günü: {hesap.fiiliCalismaGunu} · Resmî
            tatil: {hesap.resmiTatil} · Günlük net saat: {sayiBicimle(hesap.gunlukNet)} · Hedef
            saat: {sayiBicimle(hesap.hedefSaat)}
          </p>
        </div>

        <table className="w-full min-w-[820px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-left text-slate-600">
              <th className="px-3 py-3 font-semibold">Çalışan No</th>
              <th className="px-3 py-3 font-semibold">Ad</th>
              <th className="px-3 py-3 font-semibold">Soyad</th>
              <th className="px-3 py-3 font-semibold">Tarih Aralığı</th>
              <th className="px-3 py-3 text-right font-semibold">Toplam Vardiya Saati</th>
              <th className="px-3 py-3 text-right font-semibold">Eksik Gün</th>
              <th className="px-3 py-3 text-right font-semibold">Fazla Gün</th>
            </tr>
          </thead>
          <tbody>
            {!calisanlarYuklendi ? (
              <BosSatir sutunSayisi={7} mesaj="Yükleniyor..." />
            ) : satirlar.length === 0 ? (
              <BosSatir
                sutunSayisi={7}
                mesaj={
                  calisanlar.length === 0
                    ? "Henüz çalışan eklenmedi."
                    : "Filtrelere uyan çalışan bulunamadı."
                }
              />
            ) : (
              satirlar.map(({ calisan, toplamSaat, eksikGun, fazlaGun }) => (
                <tr key={calisan.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60">
                  <td className="px-3 py-2.5 font-mono text-slate-500">{calisan.id}</td>
                  <td className="px-3 py-2.5 font-medium text-slate-800">{calisan.ad}</td>
                  <td className="px-3 py-2.5 font-medium text-slate-800">{calisan.soyad}</td>
                  <td className="px-3 py-2.5 text-slate-600">{aralikMetni}</td>
                  <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-slate-900">
                    {sayiBicimle(toplamSaat)}
                  </td>
                  <td
                    className={`px-3 py-2.5 text-right tabular-nums ${
                      eksikGun > 0 ? "font-semibold text-red-600" : "text-slate-500"
                    }`}
                  >
                    {sayiBicimle(eksikGun)}
                  </td>
                  <td
                    className={`px-3 py-2.5 text-right tabular-nums ${
                      fazlaGun > 0 ? "font-semibold text-green-700" : "text-slate-500"
                    }`}
                  >
                    {sayiBicimle(fazlaGun)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Kart>

      <p className="no-print mt-3 text-xs text-slate-500">
        Hesaplama: (Aralıktaki çalışma günleri − resmî tatil) × günlük net vardiya saati = hedef
        saat. Çalışanın fiilî toplam saati bu hedeften çıkarılır, kalan fark günlük net saate
        bölünerek eksik / fazla güne çevrilir.
      </p>
    </div>
  );
}
