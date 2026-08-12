"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const BAGLANTILAR = [
  { href: "/calisanlar", ad: "Çalışanlar" },
  { href: "/vardiya-plani", ad: "Vardiya Planı" },
  { href: "/detayli-rapor", ad: "Detaylı Rapor" },
  { href: "/muhasebe-raporu", ad: "Muhasebe Raporu" },
];

export default function NavBar() {
  const yol = usePathname();

  return (
    <header className="no-print border-b border-slate-200 bg-white">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-x-8 gap-y-3 px-4 py-3">
        <Link href="/calisanlar" className="flex items-baseline gap-2">
          <span className="text-lg font-bold tracking-tight text-slate-900">OffiTec</span>
          <span className="text-sm text-slate-500">Vardiya Takip</span>
        </Link>
        <nav className="flex flex-wrap gap-1">
          {BAGLANTILAR.map((b) => {
            const aktif = yol === b.href;
            return (
              <Link
                key={b.href}
                href={b.href}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                  aktif
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {b.ad}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
