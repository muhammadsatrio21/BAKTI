import { useEffect, useState } from "react";

/** Mode fokus saat membaca. Navigasi disembunyikan lewat aturan `data-reading` di globals.css. */
export function useFocusMode() {
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (!isFocused) return;
    const page = document.documentElement;
    page.dataset.reading = "focus";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsFocused(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      delete page.dataset.reading;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isFocused]);

  return [isFocused, setIsFocused] as const;
}
