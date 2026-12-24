import { Check } from "lucide-react";

type CheckboxCardsProps = {
  name: string;
  label: string;
  hint?: string;
  options: Record<string, { label: string }>;
  /** Pilihan yang sudah dicentang sebelumnya. */
  defaultValues?: readonly string[];
};

/** Pilihan ganda berbentuk kartu. Boleh tidak dipilih sama sekali. */
export function CheckboxCards({ name, label, hint, options, defaultValues = [] }: CheckboxCardsProps) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm font-bold">{label}</legend>
      {hint && <p className="-mt-1 mb-3 text-sm text-muted">{hint}</p>}
      <div className="grid gap-2.5">
        {Object.entries(options).map(([id, option]) => (
          <label
            key={id}
            className="flex min-h-13.5 cursor-pointer items-center gap-3 rounded-input border border-line bg-surface px-4 py-3 transition-colors hover:border-input-line has-checked:border-action has-checked:bg-primary-soft has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-action"
          >
            <input
              type="checkbox"
              name={name}
              value={id}
              defaultChecked={defaultValues.includes(id)}
              className="peer sr-only"
            />
            <span className="min-w-0 flex-1 leading-snug font-semibold">{option.label}</span>
            <span
              aria-hidden
              className="grid size-6 shrink-0 place-items-center rounded-md border border-input-line text-on-action transition-colors peer-checked:border-action peer-checked:bg-action *:opacity-0 peer-checked:*:opacity-100"
            >
              <Check size={16} strokeWidth={3} />
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
