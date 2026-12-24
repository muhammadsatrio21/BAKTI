import type { LucideIcon } from "lucide-react";
import { FieldError } from "./FieldError";

type ChipGroupProps = {
  name: string;
  label: string;
  options: Record<string, { label: string; Icon?: LucideIcon }>;
  /** Kunci yang dipilih. */
  value: readonly string[];
  /** `radio` = satu pilihan, `checkbox` = boleh lebih dari satu. */
  type: "radio" | "checkbox";
  error?: string;
  onToggle: (id: string, isChecked: boolean) => void;
};

/** Pilihan pendek yang turun ke baris baru jika tidak muat. */
export function ChipGroup({ name, label, options, value, type, error, onToggle }: ChipGroupProps) {
  const errorId = `${name}-error`;
  return (
    <fieldset className="min-w-0" aria-describedby={error ? errorId : undefined}>
      <legend className="mb-2 text-sm font-bold">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {Object.entries(options).map(([id, { label: text, Icon }]) => (
          <label
            key={id}
            className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-button border border-line bg-surface px-3.5 py-2 text-[0.9375rem] leading-snug font-semibold transition-colors hover:border-input-line has-checked:border-action has-checked:bg-primary-soft has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-action"
          >
            <input
              type={type}
              name={name}
              value={id}
              checked={value.includes(id)}
              onChange={(event) => onToggle(id, event.target.checked)}
              className="sr-only"
            />
            {Icon && <Icon aria-hidden size={20} strokeWidth={1.7} className="shrink-0 text-link" />}
            {text}
          </label>
        ))}
      </div>
      <FieldError id={errorId} message={error} />
    </fieldset>
  );
}
