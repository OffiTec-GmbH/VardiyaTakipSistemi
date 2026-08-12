"use client";

import { useState } from "react";
import { girdiSinifi } from "./ui";

/**
 * Native <input type="time"> tarayicinin dil ayarina gore 12 saatlik (AM/PM)
 * gorunebiliyor ve html lang="tr" bunu degistirmiyor. Bu bilesen girisi her
 * zaman 24 saatlik "SS:DD" bicimine zorlar.
 */

/** Kullanici yazarken rakamlardan "SS:DD" taslagi uretir. */
function taslakBicimle(ham: string): string {
  const rakamlar = ham.replace(/\D/g, "").slice(0, 4);
  if (rakamlar.length <= 2) return rakamlar;
  return `${rakamlar.slice(0, 2)}:${rakamlar.slice(2)}`;
}

/** Eksik veya gecersiz girisi gecerli 24 saatlik "SS:DD" degerine tamamlar. */
export function saatiNormalize(metin: string): string | null {
  const rakamlar = metin.replace(/\D/g, "");
  if (!rakamlar) return null;
  const saat = Math.min(23, Number(rakamlar.slice(0, 2)));
  const dakika = rakamlar.length > 2 ? Math.min(59, Number(rakamlar.slice(2).padEnd(2, "0"))) : 0;
  return `${String(saat).padStart(2, "0")}:${String(dakika).padStart(2, "0")}`;
}

type Props = {
  deger: string;
  onDegisim: (saat: string) => void;
  "aria-label"?: string;
};

export default function SaatGirdisi({ deger, onDegisim, ...digerleri }: Props) {
  const [taslak, setTaslak] = useState(deger);

  function degistir(ham: string) {
    const yeni = taslakBicimle(ham);
    setTaslak(yeni);
    // Yalnizca dort rakam tamamlaninca ust bilesene gecerli bir saat bildir
    if (yeni.replace(/\D/g, "").length === 4) {
      const tam = saatiNormalize(yeni);
      if (tam) onDegisim(tam);
    }
  }

  function ayril() {
    const tam = saatiNormalize(taslak);
    setTaslak(tam ?? deger);
    if (tam) onDegisim(tam);
  }

  return (
    <input
      {...digerleri}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      maxLength={5}
      placeholder="SS:DD"
      className={`${girdiSinifi} tabular-nums`}
      value={taslak}
      onChange={(e) => degistir(e.target.value)}
      onBlur={ayril}
    />
  );
}
