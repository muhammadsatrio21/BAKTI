import type { ComponentProps } from "react";

export function Card({ className = "", ...props }: ComponentProps<"section">) {
  return <section {...props} className={`rounded-card border border-line bg-surface p-4 shadow-card sm:p-5 ${className}`} />;
}

export function SectionTitle({ className = "", ...props }: ComponentProps<"h2">) {
  return <h2 {...props} className={`font-heading text-[1.375rem] leading-tight font-semibold tracking-[-0.01em] ${className}`} />;
}
