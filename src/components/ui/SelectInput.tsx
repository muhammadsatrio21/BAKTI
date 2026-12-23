import { ChevronDown } from "lucide-react";
import type { ComponentProps } from "react";
import { FieldError } from "./FieldError";

type SelectInputProps = Omit<ComponentProps<"select">, "id" | "name"> & {
  name: string;
  label: string;
  options: { value: string; label: string }[];
  /** Pilihan kosong di urutan pertama. */
  placeholder?: string;
  error?: string;
};

export function SelectInput({ name, label, options, placeholder, error, ...props }: SelectInputProps) {
  const errorId = `${name}-error`;
  return (
    <div>
      <label htmlFor={name} className="mb-2 block text-sm font-bold">
        {label}
      </label>
      <div className="relative">
        <select
          {...props}
          id={name}
          name={name}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={`h-13.5 w-full appearance-none rounded-input border bg-surface pr-12 pl-4 text-base transition-[border-color,box-shadow] duration-200 focus:border-action focus:ring-3 focus:ring-action/20 focus:outline-none ${
            error ? "border-danger" : "border-input-line"
          }`}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden size={20} className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-link" />
      </div>
      <FieldError id={errorId} message={error} />
    </div>
  );
}
