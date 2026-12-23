import type { LucideIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { FieldError } from "./FieldError";

export type TextInputProps = Omit<ComponentProps<"input">, "id" | "name"> & {
  name: string;
  label: string;
  icon?: LucideIcon;
  error?: string;
  /** Id teks bantuan tambahan untuk pembaca layar. */
  describedBy?: string;
  /** Elemen di ujung kanan input, misalnya tombol lihat kata sandi. */
  trailing?: ReactNode;
};

/** Dasar semua kolom isian. EmailInput dan PasswordInput dibangun dari sini. */
export function TextInput({ name, label, icon: Icon, error, describedBy, trailing, ...props }: TextInputProps) {
  const errorId = `${name}-error`;
  const describedByIds = [error && errorId, describedBy].filter(Boolean).join(" ");

  return (
    <div>
      <label htmlFor={name} className="mb-2 block text-sm font-bold">
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <Icon
            aria-hidden
            size={21}
            strokeWidth={1.6}
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-link"
          />
        )}
        <input
          {...props}
          id={name}
          name={name}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedByIds || undefined}
          className={`h-13.5 w-full rounded-input border bg-surface text-base transition-[border-color,box-shadow] duration-200 placeholder:text-muted focus:border-action focus:ring-3 focus:ring-action/20 focus:outline-none ${
            error ? "border-danger" : "border-input-line"
          } ${Icon ? "pl-12.5" : "pl-4"} ${trailing ? "pr-13" : "pr-4"}`}
        />
        {trailing && <div className="absolute inset-y-0 right-1 flex items-center">{trailing}</div>}
      </div>
      <FieldError id={errorId} message={error} />
    </div>
  );
}
