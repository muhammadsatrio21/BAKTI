"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { THEME_COOKIE, type Theme } from "@/lib/theme/theme";

type ThemeContextValue = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

/** Warna berganti perlahan, kecuali pengguna mengurangi gerakan atau browsernya belum mendukung. */
function changeSmoothly(change: () => void) {
  const isReduced =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.querySelector('[data-motion="reduced"], [data-motion="minimal"]') !== null;
  if (isReduced || !document.startViewTransition) change();
  else document.startViewTransition(change);
}

type ThemeProviderProps = {
  /** Tema dari cookie, dibaca server agar halaman tidak berkedip saat dibuka. */
  initialTheme: Theme;
  children: React.ReactNode;
};

export function ThemeProvider({ initialTheme, children }: ThemeProviderProps) {
  const [theme, setThemeState] = useState(initialTheme);

  const setTheme = useCallback((next: Theme) => {
    changeSmoothly(() => {
      setThemeState(next);
      document.documentElement.dataset.theme = next;
    });
    // Hanya preferensi tampilan, bukan data pribadi.
    document.cookie = `${THEME_COOKIE}=${next}; path=/; max-age=${ONE_YEAR_IN_SECONDS}; samesite=lax`;
  }, []);

  const value = useMemo(() => ({ theme, setTheme }), [theme, setTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme harus dipakai di dalam <ThemeProvider>.");
  return context;
}
