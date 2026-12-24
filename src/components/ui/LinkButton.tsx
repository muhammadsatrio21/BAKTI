import Link from "next/link";
import type { ComponentProps } from "react";

/** Tautan yang tampil seperti tombol utama. */
export function LinkButton({ className = "", ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      className={`inline-flex min-h-13.5 items-center justify-center gap-2 rounded-button bg-action px-6 py-3 font-heading font-semibold text-on-action transition-[background-color,transform] duration-200 hover:bg-action-hover active:scale-[0.985] ${className}`}
    />
  );
}
