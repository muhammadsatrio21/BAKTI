import { Check } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { FieldError } from "./FieldError";

type CheckboxProps = Omit<ComponentProps<"input">, "id" | "name" | "type"> & {
  name: string;
  error?: string;
  children: ReactNode;
};

export function Checkbox({ name, error, children, ...props }: CheckboxProps) {
  const errorId = `${name}-error`;

  return (
    <div>
      <div className="flex items-start">
        {/* Kotak terlihat 24px, tetapi area sentuhnya 44px. */}
        <span className="relative -my-2.5 -ml-2.5 grid size-11 shrink-0 place-items-center">
          <input
            {...props}
            type="checkbox"
            id={name}
            name={name}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className="peer absolute inset-0 cursor-pointer opacity-0"
          />
          <span
            aria-hidden
            className={`size-6 rounded-md border bg-surface transition-colors peer-checked:border-action peer-checked:bg-action peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-action ${
              error ? "border-danger" : "border-input-line"
            }`}
          />
          <Check
            aria-hidden
            size={16}
            strokeWidth={3}
            className="pointer-events-none absolute text-on-action opacity-0 peer-checked:opacity-100"
          />
        </span>
        <label htmlFor={name} className="ml-1 cursor-pointer text-[0.9375rem] leading-6">
          {children}
        </label>
      </div>
      <FieldError id={errorId} message={error} />
    </div>
  );
}
