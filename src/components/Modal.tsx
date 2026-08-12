"use client";

import { ReactNode, useEffect } from "react";

type Props = {
  acik: boolean;
  baslik: string;
  onKapat: () => void;
  children: ReactNode;
  altBilgi?: ReactNode;
};

export default function Modal({ acik, baslik, onKapat, children, altBilgi }: Props) {
  useEffect(() => {
    if (!acik) return;
    const dinleyici = (e: KeyboardEvent) => {
      if (e.key === "Escape") onKapat();
    };
    window.addEventListener("keydown", dinleyici);
    return () => window.removeEventListener("keydown", dinleyici);
  }, [acik, onKapat]);

  if (!acik) return null;

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50" onClick={onKapat} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={baslik}
        className="relative w-full max-w-lg rounded-xl bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-lg font-semibold text-slate-800">{baslik}</h2>
          <button
            type="button"
            onClick={onKapat}
            className="rounded-md px-2 py-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Kapat"
          >
            ✕
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
        {altBilgi && (
          <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-4">{altBilgi}</div>
        )}
      </div>
    </div>
  );
}
