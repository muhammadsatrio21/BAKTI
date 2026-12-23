import type { ComponentProps } from "react";
import { FieldError } from "./FieldError";

type TextAreaProps = Omit<ComponentProps<"textarea">, "id" | "name"> & { name: string; label: string; error?: string };

export function TextArea({ name, label, error, ...props }: TextAreaProps) {
  const errorId = `${name}-error`;
  return (
    <div>
      <label htmlFor={name} className="mb-2 block text-sm font-bold">
        {label}
      </label>
      <textarea
        rows={3}
        {...props}
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`w-full resize-y rounded-input border bg-surface px-4 py-3 text-base transition-[border-color,box-shadow] duration-200 placeholder:text-muted focus:border-action focus:ring-3 focus:ring-action/20 focus:outline-none ${
          error ? "border-danger" : "border-input-line"
        }`}
      />
      <FieldError id={errorId} message={error} />
    </div>
  );
}
