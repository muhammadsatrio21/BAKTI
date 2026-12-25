"use client";

import { useState, useTransition, type ReactNode } from "react";
import { tryAction } from "@/lib/tryAction";
import { Button } from "./Button";
import { FormAlert } from "./FormAlert";

type ActionButtonProps = {
  action: () => Promise<{ error?: string }>;
  variant?: "primary" | "secondary";
  /** Nama lengkap untuk pembaca layar, jika teks tombolnya pendek. */
  label?: string;
  children: ReactNode;
};

/** Tombol yang langsung menjalankan satu tindakan di server dan menampilkan kesalahannya di tempat. */
export function ActionButton({ action, variant = "secondary", label, children }: ActionButtonProps) {
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-3">
      <Button
        variant={variant}
        aria-label={label}
        isLoading={isPending}
        onClick={() => startTransition(async () => setError((await tryAction(action)).error))}
      >
        {children}
      </Button>
      {error && <FormAlert tone="error">{error}</FormAlert>}
    </div>
  );
}
