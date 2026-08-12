"use client";

import { useMemo, useState } from "react";
import Modal from "@/components/Modal";
import SaatGirdisi from "@/components/SaatGirdisi";
import {
  Alan,
  BosSatir,
  birincilDugme,
  girdiSinifi,
  ikincilDugme,
  Kart,
  SayfaBasligi,
  tehlikeDugme,
} from "@/components/ui";
import { useCalisanlar, usePdfOlustur, useVardiyaKayitlari } from "@/lib/depo";
import {
  adSoyadEslesiyor,
  sayiBicimle,
  sureSaat,
  tarihAralikta,
  tarihBicimle,
} from "@/lib/zaman";

type Form = { calisanId: string; tarih: string; girisSaati: string; cikisSaati: string };

const BOS_FORM: Form = { calisanId: "", tarih: "", girisSaati: "08:00", cikisSaati: "12:00" };

export default function DetayliRaporSayfasi() {
  const [calisanlar] = useCalisanlar();
  const [kayitlar, setKayitlar, yuklendi] = useVardiyaKayitlari();
  const pdfOlustur = usePdfOlustur();

  const [baslangicTarihi, setBaslangicTarihi] = useState("");
  const [bitisTarihi, setBitisTarihi] = useState("");
  const [adFiltre, setAdFiltre] = useState("");
  const [soyadFiltre, setSoyadFiltre] = useState("");

  /** Aynı anda yalnızca bir vardiya kaydı seçilebilir. */
  const [secili, setSecili] = useState<number | null>(null);
  const [duzenleModali, setDuzenleModali] = useState(false);
  const [form, setForm] = useState<Form>(BOS_FORM);
  const [hata, setHata] = useState("");
  const [silModali, setSilModali] = useState(false);

  const calisanHaritasi = useMemo(
    () => new Map(calisanlar.map((c) => [c.id, c])),
    [calisanlar],
  );

  const satirlar = useMemo(() => {
    return kayitlar
      .map((k) => {
        const calisan = calisanHaritasi.get(k.calisanId);
        return {
          kayit: k,
          calisan,
          sure: sureSaat(k.girisSaati, k.cikisSaati),
        };
      })
      .filter(({ kayit, calisan }) => {
        if (!calisan) return false;
        if (!tarihAralikta(kayit.tarih, baslangicTarihi, bitisTarihi)) return false;
        return adSoyadEslesiyor(calisan.ad, adFiltre) && adSoyadEslesiyor(calisan.soyad, soyadFiltre);
      })
      .sort((a, b) => {
        if (a.calisan!.id !== b.calisan!.id) return a.calisan!.id - b.calisan!.id;
        if (a.kayit.tarih !== b.kayit.tarih) return a.kayit.tarih.localeCompare(b.kayit.tarih);
        return a.kayit.girisSaati.localeCompare(b.kayit.girisSaati);
      });
  }, [kayitlar, calisanHaritasi, baslangicTarihi, bitisTarihi, adFiltre, soyadFiltre]);

  const toplamSure = satirlar.reduce((t, s) => t + s.sure, 0);
  const seciliKayit = kayitlar.find((k) => k.id === secili) ?? null;

  function secimDegistir(id: number) {
    setSecili((o) => (o === id ? null : id));
  }

  function duzenleAc() {
    if (!seciliKayit) return;
    setForm({
      calisanId: String(seciliKayit.calisanId),
      tarih: seciliKayit.tarih,
      girisSaati: seciliKayit.girisSaati,
      cikisSaati: seciliKayit.cikisSaati,
    });
    setHata("");
    setDuzenleModali(true);
  }

  function formuKaydet() {
    const calisanId = Number(form.calisanId);
    if (!calisanId || !calisanHaritasi.has(calisanId)) {
      setHata("Lütfen bir çalışan seçin.");
      return;
    }
    if (!form.tarih) {
      setHata("Vardiya tarihi zorunludur.");
      return;
    }
    if (!form.girisSaati || !form.cikisSaati) {
      setHata("Giriş ve çıkış saatleri zorunludur.");
      return;
    }
    if (sureSaat(form.girisSaati, form.cikisSaati) <= 0) {
      setHata("Çıkış saati giriş saatinden sonra olmalıdır.");
      return;
    }

    if (!seciliKayit) return;
    const hedefId = seciliKayit.id;
    setKayitlar(
      kayitlar.map((k) =>
        k.id === hedefId
          ? {
              ...k,
              calisanId,
              tarih: form.tarih,
              girisSaati: form.girisSaati,
              cikisSaati: form.cikisSaati,
            }
          : k,
      ),
    );
    setDuzenleModali(false);
  }

  function silmeyiOnayla() {
    if (!seciliKayit) return;
    const id = seciliKayit.id;
    setKayitlar(kayitlar.filter((k) => k.id !== id));
    setSecili(null);
    setSilModali(false);
  }

  const seciliCalisan = seciliKayit ? calisanHaritasi.get(seciliKayit.calisanId) : undefined;
  const silinecekMetin =
    seciliKayit && seciliCalisan
      ? `"${seciliCalisan.ad} ${seciliCalisan.soyad} — ${tarihBicimle(seciliKayit.tarih)} ${seciliKayit.girisSaati}-${seciliKayit.cikisSaati}"`
      : "";

  const aralikMetni =
    baslangicTarihi || bitisTarihi
      ? `${baslangicTarihi ? tarihBicimle(baslangicTarihi) : "başlangıç yok"} - ${
          bitisTarihi ? tarihBicimle(bitisTarihi) : "bitiş yok"
        }`
      : "Tüm tarihler";

  return (
    <div>
      <SayfaBasligi
        baslik="Detaylı Rapor"
        aciklama="Çalışanların giriş-çıkış hareketleri. Mola verildiğinde çıkış yapıldığı için her satır fiilen çalışılan süreyi gösterir."
      />

      <Kart className="mb-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={ikincilDugme}
              disabled={!seciliKayit}
              onClick={duzenleAc}
              title={seciliKayit ? "" : "Düzenlemek için bir kayıt seçin"}
            >
              Düzenle
            </button>
            <button
              type="button"
              className={tehlikeDugme}
              disabled={!seciliKayit}
              onClick={() => setSilModali(true)}
              title={seciliKayit ? "" : "Silmek için bir kayıt seçin"}
            >
              Sil
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={ikincilDugme}
              onClick={() => {
                setBaslangicTarihi("");
                setBitisTarihi("");
                setAdFiltre("");
                setSoyadFiltre("");
              }}
            >
              Filtreleri Temizle
            </button>
            <button type="button" className={birincilDugme} onClick={pdfOlustur}>
              PDF Oluştur
            </button>
          </div>
        </div>
      </Kart>

      <Kart className="yazdirma-alani overflow-x-auto p-0">
        <div className="yalnizca-yazdir mb-3">
          <h2 className="text-lg font-bold">OffiTec — Detaylı Vardiya Raporu</h2>
          <p className="text-sm">Tarih aralığı: {aralikMetni}</p>
        </div>

        <table className="w-full min-w-[860px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-left text-slate-600">
              <th className="no-print w-10 px-3 py-3" aria-label="Seçim" />
              <th className="px-3 py-3 font-semibold">Çalışan No</th>
              <th className="px-3 py-3 font-semibold">Ad</th>
              <th className="px-3 py-3 font-semibold">Soyad</th>
              <th className="px-3 py-3 font-semibold">Oluşturulma Tarihi</th>
              <th className="px-3 py-3 font-semibold">Vardiya Tarihi</th>
              <th className="px-3 py-3 font-semibold">Giriş Saati</th>
              <th className="px-3 py-3 font-semibold">Çıkış Saati</th>
              <th className="px-3 py-3 text-right font-semibold">Vardiyada Geçen Süre</th>
            </tr>
          </thead>
          <tbody>
            {!yuklendi ? (
              <BosSatir sutunSayisi={9} mesaj="Yükleniyor..." />
            ) : satirlar.length === 0 ? (
              <BosSatir
                sutunSayisi={9}
                mesaj={
                  kayitlar.length === 0
                    ? "Henüz vardiya kaydı yok. “Vardiya Kaydı Ekle” ile başlayın."
                    : "Filtrelere uyan kayıt bulunamadı."
                }
              />
            ) : (
              satirlar.map(({ kayit, calisan, sure }) => {
                const satirSecili = secili === kayit.id;
                return (
                  <tr
                    key={kayit.id}
                    className={`border-b border-slate-100 last:border-0 ${
                      satirSecili ? "bg-slate-50" : "hover:bg-slate-50/60"
                    }`}
                  >
                    <td className="no-print px-3 py-2.5">
                      <input
                        type="checkbox"
                        className="h-4 w-4 accent-slate-900"
                        checked={satirSecili}
                        onChange={() => secimDegistir(kayit.id)}
                        aria-label="Kaydı seç"
                      />
                    </td>
                    <td className="px-3 py-2.5 font-mono text-slate-500">{calisan!.id}</td>
                    <td className="px-3 py-2.5 font-medium text-slate-800">{calisan!.ad}</td>
                    <td className="px-3 py-2.5 font-medium text-slate-800">{calisan!.soyad}</td>
                    <td className="px-3 py-2.5 text-slate-600">
                      {tarihBicimle(calisan!.olusturmaTarihi)}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">{tarihBicimle(kayit.tarih)}</td>
                    <td className="px-3 py-2.5 tabular-nums text-slate-700">{kayit.girisSaati}</td>
                    <td className="px-3 py-2.5 tabular-nums text-slate-700">{kayit.cikisSaati}</td>
                    <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-slate-900">
                      {sayiBicimle(sure)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
          {satirlar.length > 0 && (
            <tfoot>
              <tr className="border-t border-slate-200 bg-slate-50">
                <td className="no-print px-3 py-3" />
                <td className="px-3 py-3 font-semibold text-slate-700" colSpan={7}>
                  Toplam ({satirlar.length} kayıt)
                </td>
                <td className="px-3 py-3 text-right font-bold tabular-nums text-slate-900">
                  {sayiBicimle(toplamSure)}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </Kart>

      <Modal
        acik={duzenleModali}
        baslik="Vardiya Kaydını Düzenle"
        onKapat={() => setDuzenleModali(false)}
        altBilgi={
          <>
            <button type="button" className={ikincilDugme} onClick={() => setDuzenleModali(false)}>
              Vazgeç
            </button>
            <button type="button" className={birincilDugme} onClick={formuKaydet}>
              Kaydet
            </button>
          </>
        }
      >
        <div className="grid gap-3">
          <Alan etiket="Çalışan">
            <select
              className={girdiSinifi}
              value={form.calisanId}
              onChange={(e) => setForm({ ...form, calisanId: e.target.value })}
            >
              <option value="">Seçiniz</option>
              {calisanlar.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id} — {c.ad} {c.soyad}
                </option>
              ))}
            </select>
          </Alan>
          <Alan etiket="Vardiya Tarihi">
            <input
              type="date"
              className={girdiSinifi}
              value={form.tarih}
              onChange={(e) => setForm({ ...form, tarih: e.target.value })}
            />
          </Alan>
          <div className="grid grid-cols-2 gap-3">
            <Alan etiket="Giriş Saati" ipucu="24 saat biçimi, örn. 07:30">
              <SaatGirdisi
                key={`${secili}-giris`}
                deger={form.girisSaati}
                aria-label="Giriş saati"
                onDegisim={(s) => setForm((o) => ({ ...o, girisSaati: s }))}
              />
            </Alan>
            <Alan etiket="Çıkış Saati" ipucu="24 saat biçimi, örn. 12:00">
              <SaatGirdisi
                key={`${secili}-cikis`}
                deger={form.cikisSaati}
                aria-label="Çıkış saati"
                onDegisim={(s) => setForm((o) => ({ ...o, cikisSaati: s }))}
              />
            </Alan>
          </div>
          <p className="text-xs text-slate-500">
            Bu kaydın süresi:{" "}
            <strong>{sayiBicimle(sureSaat(form.girisSaati, form.cikisSaati))} saat</strong>
          </p>
          {hata && <p className="text-sm text-red-600">{hata}</p>}
        </div>
      </Modal>

      <Modal
        acik={silModali}
        baslik="Silme Onayı"
        onKapat={() => setSilModali(false)}
        altBilgi={
          <>
            <button type="button" className={ikincilDugme} onClick={() => setSilModali(false)}>
              Vazgeç
            </button>
            <button type="button" className={tehlikeDugme} onClick={silmeyiOnayla}>
              Sil
            </button>
          </>
        }
      >
        <p className="text-sm text-slate-700">
          {silinecekMetin} kaydını silmek istediğinize emin misiniz?
        </p>
      </Modal>
    </div>
  );
}
