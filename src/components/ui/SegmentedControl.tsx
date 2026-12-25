type SegmentedControlProps = {
  name: string;
  label: string;
  options: Record<string, { label: string }>;
  value: string;
  disabled?: boolean;
  onChange: (value: string) => void;
};

/** Beberapa pilihan pendek yang berdampingan. Memakai radio asli agar tombol panah berfungsi. */
export function SegmentedControl({ name, label, options, value, disabled, onChange }: SegmentedControlProps) {
  return (
    <fieldset className="min-w-0" disabled={disabled}>
      <legend className="mb-2 text-sm font-bold">{label}</legend>
      <div className="flex flex-wrap gap-1 rounded-button border border-line bg-surface-2 p-1">
        {Object.entries(options).map(([id, option]) => (
          <label
            key={id}
            className="grid min-h-11 flex-1 cursor-pointer place-items-center rounded-input px-2 text-center text-[0.9375rem] leading-tight font-semibold text-muted transition-colors hover:text-ink has-checked:bg-action has-checked:text-on-action has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-action"
          >
            <input
              type="radio"
              name={name}
              value={id}
              checked={value === id}
              onChange={() => onChange(id)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
