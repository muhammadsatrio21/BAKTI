import { createLucideIcon } from "lucide-react";

/** Kubah masjid sederhana untuk menu Ibadah. Garisnya mengikuti gaya ikon Lucide. */
export const DomeIcon = createLucideIcon("dome-ibadah", [
  ["path", { d: "M12 2v2.5", key: "puncak" }],
  ["path", { d: "M5 18.5c-1.6-6 3.2-7.8 7-14 3.8 6.2 8.600 8 7 14", key: "kubah" }],
  ["path", { d: "M3 21.5h18", key: "alas" }],
  ["path", { d: "M5 18.5h14", key: "tepi" }],
]);
