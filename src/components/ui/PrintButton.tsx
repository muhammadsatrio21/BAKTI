"use client";

import { Printer } from "lucide-react";
import { Button } from "./Button";

/** Mencetak bagian halaman yang memakai kelas `print-area`. */
export function PrintButton({ label }: { label: string }) {
  return (
    <Button variant="secondary" onClick={() => window.print()} className="sm:w-auto">
      <Printer aria-hidden size={20} /> {label}
    </Button>
  );
}
