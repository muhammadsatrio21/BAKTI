"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";

/** Menyalin angka tanpa titik dan spasi, supaya langsung bisa ditempel di aplikasi bank. */
export function CopyButton({ value, label }: { value: string; label: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 2500);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setState("copied");
    } catch {
      setState("failed");
    }
  }

  const Icon = state === "copied" ? Check : Copy;
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Salin ${label}`}
      className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-input border border-line bg-primary-soft px-3.5 text-[0.9375rem] font-semibold text-link transition-colors hover:bg-primary-soft-hover"
    >
      <Icon aria-hidden size={18} />
      <span role="status">{{ idle: "Salin", copied: "Tersalin", failed: "Salin manual" }[state]}</span>
    </button>
  );
}
