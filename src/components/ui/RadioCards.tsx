import type { LucideIcon } from "lucide-react";
import { FieldError } from "./FieldError";

type Option = { label: string; description?: string };

type RadioCardsProps = {
  name: string;
  label: string;
  options: Record<string, Option>;
  value: string;
  error?: string;
  /** Teks bantuan di bawah judul kelompok. */
  hint?: string;
  icons?: Record<string, LucideIcon>;
  /** "grid" menyusun dua kolom jika tempatnya cukup lebar. */
  layout?: "list" | "grid";
  onChange: (event: { target: { value: string } }) => void;
};

/** Pilihan tunggal berbentuk kartu. Memakai radio asli agar keyboard dan pembaca layar berfungsi. */
export function RadioCards({ name, label, options, value, error, hint, icons, layout = "list", onChange }: RadioCardsProps) {
  const errorId = `${name}-error`;

  return (
    <fieldset className="@container min-w-0" aria-describedby={error ? errorId : undefined}>
      <legend className="mb-2 text-sm font-bold">{label}</legend>
      {hint && <p className="-mt-1 mb-3 text-sm text-muted">{hint}</p>}
      <div className={`grid gap-2.5 ${layout === "grid" ? "@md:grid-cols-2" : ""}`}>
        {Object.entries(options).map(([id, option]) => {
          const Icon = icons?.[id];
          return (
            <label
              key={id}
              className="flex min-h-13.5 cursor-pointer items-center gap-3 rounded-input border border-line bg-surface px-4 py-3 transition-colors hover:border-input-line has-checked:border-action has-checked:bg-primary-soft has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-action"
            >
              <input
                type="radio"
                name={name}
                value={id}
                checked={value === id}
                onChange={onChange}
                className="peer sr-only"
              />
              {Icon && <Icon aria-hidden size={22} strokeWidth={1.6} className="shrink-0 text-link" />}
              <span className="min-w-0 flex-1">
                <span className="block leading-snug font-semibold">{option.label}</span>
                {option.description && (
                  <span className="mt-0.5 block text-sm leading-snug text-muted">{option.description}</span>
                )}
              </span>
              <span
                aria-hidden
                className="grid size-5 shrink-0 place-items-center rounded-full border border-input-line peer-checked:border-[6px] peer-checked:border-action"
              />
            </label>
          );
        })}
      </div>
      <FieldError id={errorId} message={error} />
    </fieldset>
  );
}
