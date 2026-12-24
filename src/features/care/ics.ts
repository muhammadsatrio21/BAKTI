import type { Reminder } from "./agenda";

const compact = (value: string) => value.replace(/[-:]/g, "");
const escapeText = (value: string) =>
  value.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/;/g, "\\;").replace(/,/g, "\\,");

/** Standar iCalendar membatasi panjang baris 75 byte. Lanjutannya diawali spasi. */
function fold(line: string): string {
  const parts: string[] = [];
  let current = "";
  for (const char of line) {
    if (Buffer.byteLength(current + char) > 73) {
      parts.push(current);
      current = "";
    }
    current += char;
  }
  return [...parts, current].join("\r\n ");
}

/**
 * Berkas kalender agar alarm berbunyi dari kalender HP, walau BHAKTI tidak dibuka.
 * Jam ditulis tanpa zona waktu, sehingga mengikuti jam di HP pengguna.
 */
export function buildCalendarFile(reminder: Reminder, createdAt = new Date()): string {
  const start = `${compact(reminder.starts_on)}T${compact(reminder.at_time.slice(0, 5))}00`;
  const until = reminder.ends_on ? `;UNTIL=${compact(reminder.ends_on)}T235959` : "";
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//BHAKTI//Pengingat//ID",
    "BEGIN:VEVENT",
    `UID:${reminder.id}@bhakti`,
    `DTSTAMP:${createdAt.toISOString().replace(/[-:]|\.\d{3}/g, "")}`,
    `DTSTART:${start}`,
    "DURATION:PT15M",
    ...(reminder.repeats === "once" ? [] : [`RRULE:FREQ=${reminder.repeats.toUpperCase()}${until}`]),
    `SUMMARY:${escapeText(reminder.title)}`,
    ...(reminder.note ? [`DESCRIPTION:${escapeText(reminder.note)}`] : []),
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeText(reminder.title)}`,
    "TRIGGER:PT0M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return `${lines.map(fold).join("\r\n")}\r\n`;
}
