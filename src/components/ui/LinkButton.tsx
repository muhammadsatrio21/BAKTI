import Link from "next/link";
import type { ComponentProps } from "react";
import { BUTTON_BASE, BUTTON_VARIANTS, type ButtonVariant } from "./buttonStyles";

type LinkButtonProps = ComponentProps<typeof Link> & {
  variant?: ButtonVariant;
  /** "compact" = lebih pendek, untuk di dalam kartu. */
  size?: "normal" | "compact";
};

const SIZES = { normal: "min-h-13.5 px-6 py-3", compact: "min-h-12 px-5 py-2" };

/** Tautan yang tampil seperti tombol. */
export function LinkButton({ variant = "primary", size = "normal", className = "", ...props }: LinkButtonProps) {
  return (
    <Link {...props} className={`inline-flex ${BUTTON_BASE} ${SIZES[size]} ${BUTTON_VARIANTS[variant]} ${className}`} />
  );
}
