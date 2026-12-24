import { Pencil } from "lucide-react";
import Link from "next/link";
import { TimePill } from "@/features/care/ReminderCard";
import { ACTIVITY_KINDS } from "./config";
import type { Activity } from "./data";
import { DoneButton } from "./DoneButton";

type ActivityCardProps = {
  activity: Activity;
  /** Tanggal yang ditampilkan, misalnya "Sabtu, 26 Desember". Kosong jika sudah jelas dari halamannya. */
  dayLabel?: string;
  /** Agenda yang belum tiba belum bisa ditandai. */
  canMark: boolean;
  canEdit: boolean;
};

export function ActivityCard({ activity, dayLabel, canMark, canEdit }: ActivityCardProps) {
  const { Icon, label } = ACTIVITY_KINDS[activity.kind];
  return (
    <li className="rounded-card border border-line bg-surface p-4 shadow-card">
      <div className="flex gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-input bg-primary-soft text-link">
          <Icon aria-hidden size={25} strokeWidth={1.6} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted">{dayLabel ?? label}</p>
          <h3 className="font-heading text-lg leading-snug font-semibold break-words">{activity.title}</h3>
          {activity.at_time && <TimePill time={activity.at_time} className="mt-2" />}
          {activity.note && (
            <p className="mt-2 text-[0.9375rem] break-words whitespace-pre-line text-muted">{activity.note}</p>
          )}
        </div>
        {canEdit && (
          <Link
            href={`/family/room/activities/${activity.id}`}
            aria-label={`Ubah ${activity.title}`}
            className="-mt-1.5 -mr-1.5 grid size-11 shrink-0 place-items-center rounded-input text-link hover:bg-surface-2"
          >
            <Pencil aria-hidden size={18} />
          </Link>
        )}
      </div>
      {canMark && <DoneButton id={activity.id} title={activity.title} isDone={activity.done_at !== null} />}
    </li>
  );
}
