"use client";

import { useState } from "react";
import SaatGirdisi from "@/components/SaatGirdisi";
import {
  Alan,
  birincilDugme,
  girdiSinifi,
  ikincilDugme,
  Kart,
  OzetKutusu,
  SayfaBasligi,
  Yukleniyor,
} from "@/components/ui";
import { useVardiyaPlani } from "@/lib/depo";
import { VardiyaPlani, VARSAYILAN_PLAN } from "@/lib/types";
import { GUNLER, gunlukNetSaat, saatiMetneCevir, sayiBicimle, sureSaat } from "@/lib/zaman";

/** "1,25" ve "1.25" girişlerini kabul eder. */
function molayiCoz(metin: string): number {
  const sayi = Number(metin.replace(",", "."));
  return Number.isFinite(sayi) && sayi >= 0 ? sayi : 0;
}

export default function VardiyaPlaniSayfasi() {
  const [plan, setPlan, yuklendi] = useVardiyaPlani();

  return (
    <div>
      <SayfaBasligi
        baslik="Vardiya Planı"
        aciklama="Çalışma günlerini, vardiya saatlerini ve mola süresini belirleyin. Raporlar bu plana göre hesaplanır."
      />
      {/* Taslak state'i kayitli plandan bir kez doldurulur; hydration bitmeden monte edilmez. */}
      {yuklendi ? <PlanFormu kayitliPlan={plan} onKaydet={setPlan} /> : <Yukleniyor />}
    </div>
  );
}

function PlanFormu({
  kayitliPlan,
  onKaydet,
}: {
  kayitliPlan: VardiyaPlani;
  onKaydet: (plan: VardiyaPlani) => void;
}) {
  const [gunler, setGunler] = useState<number[]>(kayitliPlan.calismaGunleri);
  const [baslangic, setBaslangic] = useState(kayitliPlan.baslangicSaati);
  const [bitis, setBitis] = useState(kayitliPlan.bitisSaati);
  const [molaMetin, setMolaMetin] = useState(String(kayitliPlan.molaSuresi));
  const [bildirim, setBildirim] = useState("");
  /** "Varsayılana Dön" saat girdilerini disaridan degistirdigi icin remount anahtari. */
  const [sifirlama, setSifirlama] = useState(0);

  const mola = molayiCoz(molaMetin);
  const brutSaat = sureSaat(baslangic, bitis);
  const netSaat = gunlukNetSaat(baslangic, bitis, mola);

  function gunDegistir(deger: number) {
    setBildirim("");
    setGunler((onceki) =>
      onceki.includes(deger) ? onceki.filter((g) => g !== deger) : [...onceki, deger],
    );
  }

  function kaydet() {
    onKaydet({
      calismaGunleri: [...gunler].sort((a, b) => a - b),
      baslangicSaati: baslangic,
      bitisSaati: bitis,
      molaSuresi: mola,
    });
    setBildirim("Vardiya planı kaydedildi.");
  }

  function varsayilanaDon() {
    setGunler(VARSAYILAN_PLAN.calismaGunleri);
    setBaslangic(VARSAYILAN_PLAN.baslangicSaati);
    setBitis(VARSAYILAN_PLAN.bitisSaati);
    setMolaMetin(String(VARSAYILAN_PLAN.molaSuresi));
    setSifirlama((n) => n + 1);
    setBildirim("");
  }

  const gunGrubu = (haftaSonu: boolean) =>
    GUNLER.filter((g) => g.haftaSonu === haftaSonu).map((g) => {
      const secili = gunler.includes(g.deger);
      return (
        <label
          key={g.deger}
          className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2.5 text-sm transition ${
            secili
              ? "border-slate-900 bg-slate-900 text-white"
              : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <input
            type="checkbox"
            className="h-4 w-4 accent-white"
            checked={secili}
            onChange={() => gunDegistir(g.deger)}
          />
          {g.ad}
        </label>
      );
    });

  return (
    <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
      <div className="grid gap-4">
          <Kart>
            <h2 className="mb-1 text-base font-semibold text-slate-900">Çalışma Günleri</h2>
            <p className="mb-4 text-sm text-slate-500">
              İşaretlenen günler çalışma günü olarak kabul edilir.
            </p>

            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Hafta İçi
            </div>
            <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-5">{gunGrubu(false)}</div>

            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Hafta Sonu
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">{gunGrubu(true)}</div>
          </Kart>

          <Kart>
            <h2 className="mb-4 text-base font-semibold text-slate-900">Vardiya Saatleri</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <Alan etiket="Vardiya Başlangıç Saati" ipucu="24 saat biçimi, örn. 08:00">
                <SaatGirdisi
                  key={`baslangic-${sifirlama}`}
                  deger={baslangic}
                  aria-label="Vardiya başlangıç saati"
                  onDegisim={(s) => {
                    setBaslangic(s);
                    setBildirim("");
                  }}
                />
              </Alan>
              <Alan etiket="Vardiya Bitiş Saati" ipucu="24 saat biçimi, örn. 18:00">
                <SaatGirdisi
                  key={`bitis-${sifirlama}`}
                  deger={bitis}
                  aria-label="Vardiya bitiş saati"
                  onDegisim={(s) => {
                    setBitis(s);
                    setBildirim("");
                  }}
                />
              </Alan>
              <Alan
                etiket="Mola Süresi (saat)"
                ipucu={`1.25 girilirse ${saatiMetneCevir(1.25)} olarak hesaplanır.`}
              >
                <input
                  type="text"
                  inputMode="decimal"
                  className={girdiSinifi}
                  value={molaMetin}
                  onChange={(e) => {
                    setMolaMetin(e.target.value);
                    setBildirim("");
                  }}
                  placeholder="1.25"
                />
              </Alan>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <button type="button" className={birincilDugme} onClick={kaydet}>
                Kaydet
              </button>
              <button type="button" className={ikincilDugme} onClick={varsayilanaDon}>
                Varsayılana Dön
              </button>
              {bildirim && <span className="text-sm font-medium text-green-700">{bildirim}</span>}
            </div>
          </Kart>
        </div>

        <Kart className="h-fit">
          <h2 className="mb-3 text-base font-semibold text-slate-900">Plan Özeti</h2>
          <div className="grid gap-2">
            <OzetKutusu etiket="Haftalık Çalışma Günü" deger={`${gunler.length} gün`} />
            <OzetKutusu
              etiket="Brüt Vardiya Süresi"
              deger={`${sayiBicimle(brutSaat)} saat`}
              alt={saatiMetneCevir(brutSaat)}
            />
            <OzetKutusu
              etiket="Mola"
              deger={`${sayiBicimle(mola)} saat`}
              alt={saatiMetneCevir(mola)}
            />
            <OzetKutusu
              etiket="Günlük Net Çalışma"
              deger={`${sayiBicimle(netSaat)} saat`}
              alt={saatiMetneCevir(netSaat)}
            />
            <OzetKutusu
              etiket="Haftalık Net Çalışma"
              deger={`${sayiBicimle(netSaat * gunler.length)} saat`}
            />
          </div>
          {netSaat <= 0 && (
            <p className="mt-3 text-sm text-red-600">
              Net çalışma süresi 0 veya negatif. Saatleri ve mola süresini kontrol edin.
            </p>
          )}
      </Kart>
    </div>
  );
}
