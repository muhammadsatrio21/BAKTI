import { ChevronRight, Hourglass, Lock, LockOpen, MailOpen, PencilLine, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { formatDay } from "@/lib/dates";
import { describeWait, getCapsuleState, getCapsuleTitle, type Capsule, type CapsuleState } from "./config";

const STATES: Record<CapsuleState, { heading: string; Icon: LucideIcon }> = {
  ready: { heading: "Siap dibuka", Icon: LockOpen },
  locked: { heading: "Terkunci", Icon: Lock },
  draft: { heading: "Draf", Icon: PencilLine },
  opened: { heading: "Sudah dibuka", Icon: MailOpen },
};

function describe({ opens_on }: Capsule, state: CapsuleState, today: string) {
  if (!opens_on) return "Tanggal buka belum dipilih";
  if (state === "locked") return `${formatDay(opens_on)}, ${describeWait(opens_on, today).toLowerCase()}`;
  return state === "ready" ? `Sejak ${formatDay(opens_on)}` : `Tanggal buka ${formatDay(opens_on)}`;
}

type CapsuleListProps = { capsules: Capsule[]; today: string; selectedId?: string };

export function CapsuleList({ capsules, today, selectedId }: CapsuleListProps) {
  if (capsules.length === 0) {
    return (
      <div className="flex items-center gap-4 rounded-card border border-line bg-surface p-5 shadow-card">
        <Hourglass aria-hidden size={30} strokeWidth={1.5} className="shrink-0 text-link" />
        <p>
          Belum ada kapsul. Mulailah dengan pesan singkat untuk dirimu setahun lagi, atau untuk ulang tahun orang tuamu.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {(Object.keys(STATES) as CapsuleState[]).map((state) => {
        const { heading, Icon } = STATES[state];
        const items = capsules.filter((capsule) => getCapsuleState(capsule, today) === state);
        if (items.length === 0) return null;
        return (
          <section key={state} aria-labelledby={`kapsul-${state}`}>
            <h2 id={`kapsul-${state}`} className="mb-2.5 font-heading text-lg font-semibold">
              {heading}
            </h2>
            <ul className="space-y-2.5">
              {items.map((capsule) => (
                <li key={capsule.id}>
                  <Link
                    href={`/family/time-capsule/${capsule.id}`}
                    aria-current={capsule.id === selectedId ? "page" : undefined}
                    className={`card-link flex min-h-20 items-center gap-3.5 rounded-card border bg-surface px-4 py-3 shadow-card aria-[current]:bg-primary-soft ${
                      state === "ready" ? "border-gold" : "border-line"
                    }`}
                  >
                    <span
                      className={`grid size-11 shrink-0 place-items-center rounded-input ${
                        state === "ready" ? "bg-gold text-on-gold" : "bg-primary-soft text-link"
                      }`}
                    >
                      <Icon aria-hidden size={21} strokeWidth={1.7} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 leading-snug font-semibold break-words">
                        {getCapsuleTitle(capsule)}
                      </span>
                      <span className="block text-sm text-muted">{describe(capsule, state, today)}</span>
                    </span>
                    <ChevronRight aria-hidden size={20} className="nudge shrink-0 text-link" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
