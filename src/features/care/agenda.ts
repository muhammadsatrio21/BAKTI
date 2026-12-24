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

/** Pengingat pada satu tanggal, urut dari jam paling awal. */
export const getAgenda = (reminders: Reminder[], day: string) =>
  reminders.filter((reminder) => occursOn(reminder, day)).sort((a, b) => a.at_time.localeCompare(b.at_time));

/** "08:00:00" menjadi "08.00". */
export const formatTime = (time: string) => time.slice(0, 5).replace(":", ".");
