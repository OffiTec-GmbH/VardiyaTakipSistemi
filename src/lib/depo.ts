"use client";

import { useCallback, useSyncExternalStore } from "react";
import { Calisan, VardiyaKaydi, VardiyaPlani, VARSAYILAN_PLAN } from "./types";

export const ANAHTARLAR = {
  calisanlar: "offitec.calisanlar",
  plan: "offitec.vardiyaPlani",
  kayitlar: "offitec.vardiyaKayitlari",
} as const;

/* -------------------------------------------------------------------------- */
/* localStorage tabanli basit harici store                                     */
/* -------------------------------------------------------------------------- */

type Dinleyici = () => void;

/** getSnapshot her cagrildiginda ayni referansi dondurmeli; onbellek bunu saglar. */
const onbellek = new Map<string, unknown>();
const dinleyiciler = new Map<string, Set<Dinleyici>>();

function anlikDeger<T>(anahtar: string, varsayilan: T): T {
  if (onbellek.has(anahtar)) return onbellek.get(anahtar) as T;

  let deger = varsayilan;
  if (typeof window !== "undefined") {
    try {
      const ham = window.localStorage.getItem(anahtar);
      if (ham !== null) deger = JSON.parse(ham) as T;
    } catch {
      // bozuk kayit varsa varsayilanla devam et
    }
  }
  onbellek.set(anahtar, deger);
  return deger;
}

function yaz<T>(anahtar: string, deger: T) {
  onbellek.set(anahtar, deger);
  try {
    window.localStorage.setItem(anahtar, JSON.stringify(deger));
  } catch {
    // kota dolu olabilir
  }
  dinleyiciler.get(anahtar)?.forEach((fn) => fn());
}

function abone(anahtar: string, fn: Dinleyici) {
  let kume = dinleyiciler.get(anahtar);
  if (!kume) {
    kume = new Set();
    dinleyiciler.set(anahtar, kume);
  }
  kume.add(fn);

  // Diger sekmelerde yapilan degisiklikleri de yakala
  const depoDinleyici = (e: StorageEvent) => {
    if (e.key !== anahtar) return;
    onbellek.delete(anahtar);
    fn();
  };
  window.addEventListener("storage", depoDinleyici);

  return () => {
    kume.delete(fn);
    window.removeEventListener("storage", depoDinleyici);
  };
}

/** Sunucuda false, tarayicida (hydration sonrasi) true. */
const hicAbone = () => () => {};
export function useIstemcide(): boolean {
  return useSyncExternalStore(
    hicAbone,
    () => true,
    () => false,
  );
}

/**
 * localStorage destekli state.
 * `varsayilan` sabit bir referans olmali (modul seviyesinde tanimlanmis).
 */
export function useYerelDepo<T>(anahtar: string, varsayilan: T) {
  const deger = useSyncExternalStore(
    useCallback((fn: Dinleyici) => abone(anahtar, fn), [anahtar]),
    useCallback(() => anlikDeger(anahtar, varsayilan), [anahtar, varsayilan]),
    useCallback(() => varsayilan, [varsayilan]),
  );

  const ayarla = useCallback(
    (sonraki: T | ((onceki: T) => T)) => {
      const mevcut = anlikDeger(anahtar, varsayilan);
      const yeni =
        typeof sonraki === "function" ? (sonraki as (onceki: T) => T)(mevcut) : sonraki;
      yaz(anahtar, yeni);
    },
    [anahtar, varsayilan],
  );

  const yuklendi = useIstemcide();

  return [deger, ayarla, yuklendi] as const;
}

/* -------------------------------------------------------------------------- */
/* Varlik bazli kancalar                                                       */
/* -------------------------------------------------------------------------- */

const BOS_CALISANLAR: Calisan[] = [];
const BOS_KAYITLAR: VardiyaKaydi[] = [];

export function useCalisanlar() {
  return useYerelDepo<Calisan[]>(ANAHTARLAR.calisanlar, BOS_CALISANLAR);
}

export function useVardiyaPlani() {
  return useYerelDepo<VardiyaPlani>(ANAHTARLAR.plan, VARSAYILAN_PLAN);
}

export function useVardiyaKayitlari() {
  return useYerelDepo<VardiyaKaydi[]>(ANAHTARLAR.kayitlar, BOS_KAYITLAR);
}

export function sonrakiId(kayitlar: { id: number }[]): number {
  return kayitlar.reduce((enBuyuk, k) => Math.max(enBuyuk, k.id), 0) + 1;
}

/** Yazdirma diyalogunu acar (tarayicidan "PDF olarak kaydet" secilir). */
export function usePdfOlustur() {
  return useCallback(() => {
    window.print();
  }, []);
}
