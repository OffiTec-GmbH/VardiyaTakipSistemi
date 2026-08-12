"use client";

import { useMemo, useState } from "react";
import Modal from "@/components/Modal";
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
import { sonrakiId, useCalisanlar, useVardiyaKayitlari } from "@/lib/depo";
import { Calisan } from "@/lib/types";
import { adSoyadEslesiyor, tarihBicimle } from "@/lib/zaman";

type Form = { ad: string; soyad: string };

const BOS_FORM: Form = { ad: "", soyad: "" };

export default function CalisanlarSayfasi() {
  const [calisanlar, setCalisanlar, yuklendi] = useCalisanlar();
  const [kayitlar, setKayitlar] = useVardiyaKayitlari();

  const [adFiltre, setAdFiltre] = useState("");
  const [soyadFiltre, setSoyadFiltre] = useState("");
  /** Aynı anda yalnızca bir çalışan seçilebilir. */
  const [secili, setSecili] = useState<number | null>(null);

  const [formModali, setFormModali] = useState<"kapali" | "ekle" | "duzenle">("kapali");
  const [form, setForm] = useState<Form>(BOS_FORM);
  const [hata, setHata] = useState("");
  const [silModali, setSilModali] = useState(false);

  const filtreliler = useMemo(
    () =>
      calisanlar.filter(
        (c) => adSoyadEslesiyor(c.ad, adFiltre) && adSoyadEslesiyor(c.soyad, soyadFiltre),
      ),
    [calisanlar, adFiltre, soyadFiltre],
  );

  const seciliCalisan = calisanlar.find((c) => c.id === secili) ?? null;

  function secimDegistir(id: number) {
    setSecili((onceki) => (onceki === id ? null : id));
  }

  function ekleAc() {
    setForm(BOS_FORM);
    setHata("");
    setFormModali("ekle");
  }

  function duzenleAc() {
    if (!seciliCalisan) return;
    setForm({ ad: seciliCalisan.ad, soyad: seciliCalisan.soyad });
    setHata("");
    setFormModali("duzenle");
  }

  function formuKaydet() {
    const ad = form.ad.trim();
    const soyad = form.soyad.trim();
    if (!ad || !soyad) {
      setHata("Ad ve soyad alanları zorunludur.");
      return;
    }

    if (formModali === "ekle") {
      const yeni: Calisan = {
        id: sonrakiId(calisanlar),
        ad,
        soyad,
        olusturmaTarihi: new Date().toISOString(),
      };
      setCalisanlar([...calisanlar, yeni]);
    } else {
      if (!seciliCalisan) return;
      setCalisanlar(calisanlar.map((c) => (c.id === seciliCalisan.id ? { ...c, ad, soyad } : c)));
    }
    setFormModali("kapali");
  }

  function silmeyiOnayla() {
    if (!seciliCalisan) return;
    const id = seciliCalisan.id;
    setCalisanlar(calisanlar.filter((c) => c.id !== id));
    setKayitlar(kayitlar.filter((k) => k.calisanId !== id));
    setSecili(null);
    setSilModali(false);
  }

  return (
    <div>
      <SayfaBasligi
        baslik="Çalışanlar"
        aciklama="Çalışanları ekleyin, güncelleyin ve silin. Kayıtlar tarayıcıda saklanır."
      />

      <Kart className="mb-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="grid w-full max-w-lg grid-cols-1 gap-3 sm:grid-cols-2">
            <Alan etiket="Ad ile ara">
              <input
                className={girdiSinifi}
                value={adFiltre}
                onChange={(e) => setAdFiltre(e.target.value)}
                placeholder="Örn. Samet"
              />
            </Alan>
            <Alan etiket="Soyad ile ara">
              <input
                className={girdiSinifi}
                value={soyadFiltre}
                onChange={(e) => setSoyadFiltre(e.target.value)}
                placeholder="Örn. Çelik"
              />
            </Alan>
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" className={birincilDugme} onClick={ekleAc}>
              + Ekle
            </button>
            <button
              type="button"
              className={ikincilDugme}
              disabled={!seciliCalisan}
              onClick={duzenleAc}
              title={seciliCalisan ? "" : "Düzenlemek için bir çalışan seçin"}
            >
              Düzenle
            </button>
            <button
              type="button"
              className={tehlikeDugme}
              disabled={!seciliCalisan}
              onClick={() => setSilModali(true)}
              title={seciliCalisan ? "" : "Silmek için bir çalışan seçin"}
            >
              Sil
            </button>
          </div>
        </div>
      </Kart>

      <Kart className="overflow-x-auto p-0">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-left text-slate-600">
              <th className="w-10 px-3 py-3" aria-label="Seçim" />
              <th className="px-3 py-3 font-semibold">Çalışan No</th>
              <th className="px-3 py-3 font-semibold">Ad</th>
              <th className="px-3 py-3 font-semibold">Soyad</th>
              <th className="px-3 py-3 font-semibold">Oluşturulma Tarihi</th>
            </tr>
          </thead>
          <tbody>
            {!yuklendi ? (
              <BosSatir sutunSayisi={5} mesaj="Yükleniyor..." />
            ) : filtreliler.length === 0 ? (
              <BosSatir
                sutunSayisi={5}
                mesaj={
                  calisanlar.length === 0
                    ? "Henüz çalışan eklenmedi. Başlamak için “Ekle” butonunu kullanın."
                    : "Arama kriterlerine uyan çalışan bulunamadı."
                }
              />
            ) : (
              filtreliler.map((c) => {
                const satirSecili = secili === c.id;
                return (
                  <tr
                    key={c.id}
                    className={`border-b border-slate-100 last:border-0 ${
                      satirSecili ? "bg-slate-50" : "hover:bg-slate-50/60"
                    }`}
                  >
                    <td className="px-3 py-2.5">
                      <input
                        type="checkbox"
                        className="h-4 w-4 accent-slate-900"
                        checked={satirSecili}
                        onChange={() => secimDegistir(c.id)}
                        aria-label={`${c.ad} ${c.soyad} seç`}
                      />
                    </td>
                    <td className="px-3 py-2.5 font-mono text-slate-500">{c.id}</td>
                    <td className="px-3 py-2.5 font-medium text-slate-800">{c.ad}</td>
                    <td className="px-3 py-2.5 font-medium text-slate-800">{c.soyad}</td>
                    <td className="px-3 py-2.5 text-slate-600">{tarihBicimle(c.olusturmaTarihi)}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </Kart>

      <p className="mt-3 text-xs text-slate-500">
        Toplam {calisanlar.length} çalışan ·{" "}
        {seciliCalisan ? `Seçili: ${seciliCalisan.ad} ${seciliCalisan.soyad}` : "Seçim yok"}
      </p>

      <Modal
        acik={formModali !== "kapali"}
        baslik={formModali === "ekle" ? "Yeni Çalışan Ekle" : "Çalışanı Düzenle"}
        onKapat={() => setFormModali("kapali")}
        altBilgi={
          <>
            <button
              type="button"
              className={ikincilDugme}
              onClick={() => setFormModali("kapali")}
            >
              Vazgeç
            </button>
            <button type="button" className={birincilDugme} onClick={formuKaydet}>
              Kaydet
            </button>
          </>
        }
      >
        <div className="grid gap-3">
          <Alan etiket="Ad">
            <input
              className={girdiSinifi}
              value={form.ad}
              autoFocus
              onChange={(e) => setForm({ ...form, ad: e.target.value })}
              placeholder="Samet"
            />
          </Alan>
          <Alan etiket="Soyad">
            <input
              className={girdiSinifi}
              value={form.soyad}
              onChange={(e) => setForm({ ...form, soyad: e.target.value })}
              placeholder="Çelik"
            />
          </Alan>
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
          {seciliCalisan && `"${seciliCalisan.ad} ${seciliCalisan.soyad}"`} kaydını silmek
          istediğinize emin misiniz?
        </p>
        <p className="mt-2 text-xs text-slate-500">
          Bu işlem çalışana ait vardiya kayıtlarını da siler ve geri alınamaz.
        </p>
      </Modal>
    </div>
  );
}
