import type { ReactNode } from "react";
import { formatDay } from "@/lib/dates";
import { CATEGORY_ICONS } from "./categoryIcons";
import { CATEGORIES } from "./config";
import type { Initiative } from "./data";

/** Satu catatan kebaikan. `owner` diisi saat wali melihat catatan anaknya. */
export function InitiativeItem({ item, owner, children }: { item: Initiative; owner?: string; children?: ReactNode }) {
  const Icon = CATEGORY_ICONS[item.category];
  const details = [owner, CATEGORIES[item.category].label, formatDay(item.happened_on)].filter(Boolean).join(" · ");
  return (
    <li className="flex gap-4 rounded-card border border-line bg-surface p-4 shadow-card">
      <Icon aria-hidden size={24} strokeWidth={1.6} className="mt-0.5 shrink-0 text-link" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold break-words">{item.title}</p>
        <p className="text-sm text-muted">{details}</p>
        {item.note && <p className="mt-2 text-[0.9375rem] break-words whitespace-pre-line">{item.note}</p>}
        {children}
      </div>
    </li>
  );
}
