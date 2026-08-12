import { ReactNode } from "react";

export const girdiSinifi =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200 disabled:bg-slate-100";

export const dugmeSinifi =
  "inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40";

export const birincilDugme = `${dugmeSinifi} bg-slate-900 text-white hover:bg-slate-700 disabled:hover:bg-slate-900`;
export const ikincilDugme = `${dugmeSinifi} border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:hover:bg-white`;
export const tehlikeDugme = `${dugmeSinifi} bg-red-600 text-white hover:bg-red-700 disabled:hover:bg-red-600`;

export function SayfaBasligi({ baslik, aciklama }: { baslik: string; aciklama?: string }) {
  return (
    <div className="no-print mb-5">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">{baslik}</h1>
      {aciklama && <p className="mt-1 text-sm text-slate-500">{aciklama}</p>}
    </div>
  );
}

export function Kart({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-xl border border-slate-200 bg-white p-4 shadow-sm ${className}`}>
      {children}
    </section>
  );
}

export function Alan({
  etiket,
  ipucu,
  children,
}: {
  etiket: string;
  ipucu?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">{etiket}</span>
      {children}
      {ipucu && <span className="mt-1 block text-xs text-slate-500">{ipucu}</span>}
    </label>
  );
}

export function OzetKutusu({ etiket, deger, alt }: { etiket: string; deger: string; alt?: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{etiket}</div>
      <div className="mt-0.5 text-lg font-semibold text-slate-900">{deger}</div>
      {alt && <div className="text-xs text-slate-500">{alt}</div>}
    </div>
  );
}

export function Yukleniyor() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 shadow-sm">
      Yükleniyor...
    </div>
  );
}

export function BosSatir({ sutunSayisi, mesaj }: { sutunSayisi: number; mesaj: string }) {
  return (
    <tr>
      <td colSpan={sutunSayisi} className="px-3 py-10 text-center text-sm text-slate-500">
        {mesaj}
      </td>
    </tr>
  );
}
