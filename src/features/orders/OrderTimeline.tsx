import { Check, X } from "lucide-react";
import { formatDateTime, type TimelineStep } from "./config";

const DOTS = {
  done: "bg-action text-on-action",
  current: "border-2 border-gold bg-surface",
  problem: "bg-danger text-surface",
  todo: "border-2 border-line bg-surface",
};
const STATE_TEXT = { done: "Selesai", current: "Sedang berjalan", problem: "Perlu perhatian", todo: "Belum" };

/** Riwayat perkembangan pesanan. Keadaannya ditandai ikon dan teks, tidak hanya warna. */
export function OrderTimeline({ steps, timezone }: { steps: TimelineStep[]; timezone: string }) {
  return (
    <ol className="stagger">
      {steps.map(({ label, state, at }, index) => (
        <li
          key={label}
          aria-current={state === "current" ? "step" : undefined}
          className="relative flex gap-4 pb-5 last:pb-0"
        >
          {index < steps.length - 1 && (
            <span
              aria-hidden
              className={`absolute top-7 bottom-0 left-3.25 w-0.5 ${state === "done" ? "bg-action" : "bg-line"}`}
            />
          )}
          <span aria-hidden className={`z-1 grid size-7 shrink-0 place-items-center rounded-full ${DOTS[state]}`}>
            {state === "done" && <Check size={16} strokeWidth={3} />}
            {state === "problem" && <X size={16} strokeWidth={3} />}
          </span>
          <div className="min-w-0 pt-0.5">
            <p className={state === "todo" ? "text-muted" : "font-semibold"}>
              {label}
              <span className="sr-only">: {STATE_TEXT[state]}</span>
            </p>
            {at && <p className="text-sm text-muted">{formatDateTime(at, timezone)}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
