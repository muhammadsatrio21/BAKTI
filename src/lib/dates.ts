/** Tanggal tanpa jam ditulis sebagai "2026-12-23" supaya tidak bergeser karena zona waktu. */

export const addDays = (day: string, amount: number) => {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
};

const longDate = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export const formatDay = (day: string) => longDate.format(new Date(`${day}T00:00:00Z`));
