type SwitchProps = { label: string; checked: boolean; disabled?: boolean; onClick: () => void };

/** Sakelar nyala atau mati. Area sentuhnya 48px walau gambarnya lebih kecil. */
export function Switch({ label, checked, disabled, onClick }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid h-12 w-16 shrink-0 place-items-center rounded-input"
    >
      <span
        className={`flex h-7.5 w-13.5 items-center rounded-full border p-0.75 transition-colors ${
          checked ? "border-action bg-action" : "border-input-line bg-surface-2"
        }`}
      >
        <span
          className={`size-5.5 rounded-full transition-transform ${checked ? "translate-x-6 bg-on-action" : "bg-input-line"}`}
        />
      </span>
    </button>
  );
}
