import { getWeekdayIndex } from "../../lib/dates.ts";
import type { ReminderKind, Repeat } from "./config.ts";

export type Reminder = {
  id: string;
  kind: ReminderKind;
  title: string;
  note: string | null;
  /** Dari database berbentuk "08:00:00". */
  at_time: string;
  repeats: Repeat;
  starts_on: string;
  ends_on: string | null;
  is_active: boolean;
};

type Schedule = Pick<Reminder, "repeats" | "starts_on" | "ends_on" | "is_active">;

/** Apakah pengingat ini jatuh pada tanggal `day`. */
export function occursOn({ repeats, starts_on, ends_on, is_active }: Schedule, day: string): boolean {
  if (!is_active || day < starts_on) return false;
  if (repeats === "once") return day === starts_on;
  if (ends_on && day > ends_on) return false;
  return repeats === "daily" || getWeekdayIndex(day) === getWeekdayIndex(starts_on);
}

/** Pengingat dalam agenda. `snoozed_to` adalah jam barunya jika ditunda pada tanggal itu. */
export type AgendaItem = Reminder & { snoozed_to?: string };

/** Pengingat pada satu tanggal, urut dari jam paling awal. `snoozes` memuat jam baru tiap id yang ditunda. */
export const getAgenda = (reminders: Reminder[], day: string, snoozes?: Map<string, string>): AgendaItem[] =>
  reminders
    .filter((reminder) => occursOn(reminder, day))
    .map((reminder) => ({ ...reminder, snoozed_to: snoozes?.get(reminder.id) }))
    .sort((a, b) => (a.snoozed_to ?? a.at_time).localeCompare(b.snoozed_to ?? b.at_time));

/** "08:00:00" menjadi "08.00". */
export const formatTime = (time: string) => time.slice(0, 5).replace(":", ".");
