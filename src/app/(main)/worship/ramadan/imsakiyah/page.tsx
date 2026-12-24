import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { PrintButton } from "@/components/ui/PrintButton";
import { TIMEZONE_LABELS } from "@/features/prayer/cities";
import { PrayerSetupCard } from "@/features/prayer/PrayerSetupCard";
import { PRAYER_METHODS, formatClock } from "@/features/prayer/times";
import { readPrayerSettings } from "@/features/prayer/view";
import { requireRamadanAccount } from "@/features/ramadan/access";
import { getFastingTimes, getRamadanDays, IMSAK_MINUTES } from "@/features/ramadan/config";
import { getCurrentRamadan } from "@/features/ramadan/data";

export const metadata: Metadata = { title: "Jadwal imsakiyah" };

const shortDay = new Intl.DateTimeFormat("id-ID", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

export default async function ImsakiyahPage() {
  const { preferences } = await requireRamadanAccount();
  const { today, estimate, goal, range } = await getCurrentRamadan();
  const prayer = readPrayerSettings(preferences);

  return (
    <>
      <PageHeader title="Jadwal imsakiyah" isNarrow back={{ href: "/worship/ramadan", label: "Mode Ramadan" }} />
      <div className="mx-auto max-w-reading space-y-5">
        {prayer ? (
          <>
            <section className="print-area rounded-card border border-line bg-surface p-3 shadow-card sm:p-5">
              <h2 className="px-1 font-heading text-lg font-semibold">
                Ramadan {estimate.year} H, {prayer.city.name} ({TIMEZONE_LABELS[prayer.city.timezone]})
              </h2>
              {!goal && <p className="px-1 text-sm text-muted">Tanggal masih perkiraan kalender, belum resmi.</p>}
              <table className="mt-3 w-full text-center text-sm tabular-nums sm:text-base print:text-xs">
                <thead className="text-muted">
                  <tr>
                    <th scope="col" className="px-1 py-2 text-left font-semibold">
                      Hari
                    </th>
                    {["Imsak", "Subuh", "Magrib", "Isya"].map((label) => (
                      <th key={label} scope="col" className="px-1 py-2 font-semibold">
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {getRamadanDays(range).map((day, index) => {
                    const { imsak, fajr, maghrib, isha } = getFastingTimes(prayer.city, prayer.method, day);
                    return (
                      <tr
                        key={day}
                        className={`border-t border-line ${day === today ? "bg-primary-soft font-semibold" : ""}`}
                      >
                        <th scope="row" className="px-1 py-2 text-left font-normal print:py-1">
                          <span className="inline-block w-6 font-semibold">{index + 1}</span>
                          <span className="text-muted max-sm:block">
                            {shortDay.format(new Date(`${day}T00:00:00Z`))}
                          </span>
                        </th>
                        {[imsak, fajr, maghrib, isha].map((time, column) => (
                          <td key={column} className="px-1 py-2 print:py-1">
                            {formatClock(time, prayer.city.timezone)}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="mt-3 px-1 text-sm text-muted print:text-xs">
                Metode {PRAYER_METHODS[prayer.method].label}. Imsak ditulis {IMSAK_MINUTES} menit sebelum Subuh sebagai
                waktu berhati-hati. Bisa berbeda 1 sampai 2 menit dari jadwal resmi di daerahmu.
              </p>
            </section>
            <PrintButton label="Cetak atau simpan PDF" />
          </>
        ) : (
          <PrayerSetupCard />
        )}
      </div>
    </>
  );
}
