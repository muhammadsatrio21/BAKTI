import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { formatWeekdayLong } from "@/lib/dates";
import { MOODS, PROMPTS, type Journal } from "./config";
import { MOOD_ICONS } from "./moodIcons";

export function JournalCard({ journal }: { journal: Journal }) {
  const { id, day, prompt, mood, body } = journal;
  const MoodIcon = mood && MOOD_ICONS[mood];
  return (
    <li>
      <Link
        href={`/journal/${id}`}
        className="card-link flex items-center gap-3 rounded-card border border-line bg-surface p-4 shadow-card"
      >
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
            {formatWeekdayLong(day)} {day.slice(0, 4)}
            {MoodIcon && (
              <span className="inline-flex items-center gap-1">
                <MoodIcon aria-hidden size={17} strokeWidth={1.7} />
                {MOODS[mood].label}
              </span>
            )}
          </span>
          {prompt && <span className="mt-1.5 block leading-snug font-semibold">{PROMPTS[prompt].label}</span>}
          <span className="mt-1 line-clamp-4 leading-relaxed break-words whitespace-pre-line">{body}</span>
        </span>
        <ChevronRight aria-hidden size={21} className="nudge shrink-0 text-link" />
      </Link>
    </li>
  );
}
