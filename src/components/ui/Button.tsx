import type { ComponentProps } from "react";
import { BUTTON_BASE, BUTTON_DISABLED, BUTTON_VARIANTS, type ButtonVariant } from "./buttonStyles";
import { LoadingIndicator } from "./LoadingIndicator";

type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  isLoading?: boolean;
  /** Teks pengganti selama permintaan berlangsung. */
  loadingText?: string;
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
      className={`flex min-h-13.5 w-full px-6 py-3 ${BUTTON_BASE} ${
        disabled && !isLoading ? BUTTON_DISABLED : BUTTON_VARIANTS[variant]
      } ${isLoading ? "cursor-progress opacity-80" : ""} ${className}`}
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
