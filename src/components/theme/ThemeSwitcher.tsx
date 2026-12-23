"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import type { Theme } from "@/lib/theme/theme";
import { useTheme } from "./ThemeProvider";

const OPTIONS: { value: Theme; label: string; Icon: typeof Sun }[] = [
  { value: "light", label: "Mode terang", Icon: Sun },
  { value: "dark", label: "Mode gelap", Icon: Moon },
  { value: "system", label: "Ikuti sistem", Icon: Monitor },
];

/** Tiga pilihan tema. Memakai radio asli agar tombol panah dan pembaca layar berfungsi. */
export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();

  return (
    <fieldset className="inline-flex rounded-full border border-line bg-surface/70">
      <legend className="sr-only">Tema tampilan</legend>
      {OPTIONS.map(({ value, label, Icon }) => (
        <label
          key={value}
          title={label}
          className="relative grid size-11 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:text-ink has-checked:bg-surface-2 has-checked:text-link has-focus-visible:outline-2 has-focus-visible:outline-action"
        >
          <input
            type="radio"
            name="tema"
            value={value}
            checked={theme === value}
            onChange={() => setTheme(value)}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
          <Icon aria-hidden size={18} strokeWidth={1.75} />
          <span className="sr-only">{label}</span>
        </label>
      ))}
    </fieldset>
  );
}
