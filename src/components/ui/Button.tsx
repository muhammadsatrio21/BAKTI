import type { ComponentProps } from "react";
import { LoadingIndicator } from "./LoadingIndicator";

type ButtonProps = ComponentProps<"button"> & {
  variant?: "primary" | "secondary" | "danger";
  isLoading?: boolean;
  /** Teks pengganti selama permintaan berlangsung. */
  loadingText?: string;
};

const VARIANTS = {
  primary: "bg-action text-on-action hover:bg-action-hover",
  secondary: "border border-input-line text-link hover:bg-surface-2",
  danger: "border border-danger text-danger hover:bg-danger-bg",
};

export function Button({
  variant = "primary",
  isLoading = false,
  loadingText,
  type = "button",
  disabled,
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={`flex min-h-13.5 w-full items-center justify-center gap-2 rounded-button px-6 py-3 font-heading font-semibold transition-[background-color,transform] duration-200 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-75 disabled:active:scale-100 ${VARIANTS[variant]} ${className}`}
    >
      {isLoading ? (
        <>
          <span>
            <LoadingIndicator size={20} />
          </span>
          {loadingText ?? children}
        </>
      ) : (
        children
      )}
    </button>
  );
}
