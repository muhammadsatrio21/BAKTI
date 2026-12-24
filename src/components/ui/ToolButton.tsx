import type { ReactNode } from "react";

type ToolButtonProps = {
  label: string;
  isPressed?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
};

/** Tombol ikon di bilah alat bacaan. `label` dibaca pembaca layar dan muncul saat disorot. */
export function ToolButton({ label, isPressed, disabled, onClick, children }: ToolButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={isPressed}
      disabled={disabled}
      onClick={onClick}
      className={`grid size-11 shrink-0 place-items-center rounded-input text-link hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-40 ${
        isPressed ? "bg-primary-soft" : ""
      }`}
    >
      {children}
    </button>
  );
}
