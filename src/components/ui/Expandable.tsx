"use client";

import { CirclePlus } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "./Button";

/** Formulir yang baru terbuka setelah tombolnya ditekan, supaya halaman tetap ringkas. */
export function Expandable({ label, children }: { label: string; children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  if (!isOpen) {
    return (
      <Button variant="secondary" onClick={() => setIsOpen(true)}>
        <CirclePlus aria-hidden size={21} strokeWidth={1.8} />
        {label}
      </Button>
    );
  }
  return (
    <div role="group" aria-label={label} className="rounded-card border border-line bg-surface p-4 shadow-card sm:p-5">
      {children}
      <button
        type="button"
        onClick={() => setIsOpen(false)}
        className="mx-auto mt-2 flex min-h-11 items-center rounded-md px-3 font-semibold text-link underline-offset-4 hover:underline"
      >
        Batal
      </button>
    </div>
  );
}
