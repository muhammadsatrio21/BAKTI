import { CircleAlert } from "lucide-react";

/** Pesan kesalahan di bawah kolom: ikon dan teks, tidak hanya warna. */
export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 flex items-start gap-1.5 text-sm text-danger">
      <CircleAlert aria-hidden size={16} className="mt-0.5 shrink-0" />
      {message}
    </p>
  );
}
