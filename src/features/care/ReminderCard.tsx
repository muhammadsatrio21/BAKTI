import { CalendarArrowDown, Clock, Pencil } from "lucide-react";
import Link from "next/link";
import { BotanicalSprig } from "@/components/brand/BotanicalSprig";
import { formatTime, type AgendaItem } from "./agenda";
import { KINDS } from "./config";
import { LogButton } from "./LogButton";
import { SnoozeControl } from "./SnoozeControl";

type ReminderCardProps = {
  reminder: AgendaItem;
  day: string;
  isLogged: boolean;
  /** Hari yang belum tiba belum bisa ditandai. */
  canLog: boolean;
  /** Hanya pengingat hari ini yang bisa ditunda. */
  canSnooze: boolean;
};

export function ReminderCard({ reminder, day, isLogged, canLog, canSnooze }: ReminderCardProps) {
  const { Icon, label, doneLabel } = KINDS[reminder.kind];
  return (
    <li className="relative isolate overflow-hidden rounded-card border border-line bg-surface p-4 shadow-card">
      <BotanicalSprig className="absolute top-2 -right-px -z-10 w-16 opacity-60" />
      <div className="flex gap-4">
        <span className="grid size-13 shrink-0 place-items-center rounded-input bg-primary-soft text-link">
          <Icon aria-hidden size={27} strokeWidth={1.6} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted">{label}</p>
          <h3 className="pr-12 font-heading text-lg leading-snug font-semibold break-words">{reminder.title}</h3>
          <TimePill time={reminder.snoozed_to ?? reminder.at_time} className="mt-2" />
          {reminder.snoozed_to && (
            <p className="mt-1 text-sm text-muted">Ditunda dari {formatTime(reminder.at_time)}, hanya hari ini.</p>
          )}
          {reminder.note && (
            <p className="mt-2 text-[0.9375rem] break-words whitespace-pre-line text-muted">{reminder.note}</p>
          )}
        </div>
      </div>
      {canLog && <LogButton id={reminder.id} day={day} title={reminder.title} label={doneLabel} isLogged={isLogged} />}
      {canSnooze && !isLogged && (
        <SnoozeControl id={reminder.id} day={day} title={reminder.title} isSnoozed={Boolean(reminder.snoozed_to)} />
      )}
      <div className={`${canSnooze && !isLogged ? "" : "mt-2"} -mb-2 flex flex-wrap gap-x-4`}>
        <Link
          href={`/family/care/reminders/${reminder.id}`}
          aria-label={`Ubah ${reminder.title}`}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-md text-[0.9375rem] font-semibold text-link underline-offset-4 hover:underline"
        >
          <Pencil aria-hidden size={16} />
          Ubah
        </Link>
        <a
          href={`/api/reminders/${reminder.id}/calendar`}
          aria-label={`Simpan ${reminder.title} ke kalender HP`}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-md text-[0.9375rem] font-semibold text-link underline-offset-4 hover:underline"
        >
          <CalendarArrowDown aria-hidden size={17} />
          Simpan ke kalender HP
        </a>
      </div>
    </li>
  );
}

export function TimePill({ time, className = "" }: { time: string; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-gold/35 px-3 py-0.5 text-[0.9375rem] tabular-nums ${className}`}
    >
      <Clock aria-hidden size={16} />
      {formatTime(time)}
    </span>
  );
}
