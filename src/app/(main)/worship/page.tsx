import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, SectionTitle } from "@/components/ui/Card";
import { TIMEZONE_LABELS } from "@/features/prayer/cities";
import { NextPrayerCard } from "@/features/prayer/NextPrayerCard";
import { PrayerSetupCard } from "@/features/prayer/PrayerSetupCard";
import { PRAYER_METHODS, formatClock, getLocalDay, getPrayerTimes } from "@/features/prayer/times";
import { getNextPrayerProps, readPrayerSettings } from "@/features/prayer/view";
import { requireAccount } from "@/features/profile/account";
import { formatDay } from "@/lib/dates";

export const metadata: Metadata = { title: "Ibadah" };

export default async function WorshipPage() {
  const { preferences } = await requireAccount();
  const settings = readPrayerSettings(preferences);

  if (!settings) {
    return (
      <>
        <PageHeader title="Ibadah" subtitle="Temani perjalanan harianmu." />
        <div className="max-w-2xl">
          <PrayerSetupCard />
        </div>
      </>
    );
  }

  const { city, method } = settings;
  const now = new Date();
  const today = getLocalDay(now, city.timezone);
  const schedule = getPrayerTimes(city, method, today);

  return (
    <>
      <PageHeader title="Ibadah" subtitle="Temani perjalanan harianmu." />
      <div className="grid gap-7 lg:grid-cols-2 lg:items-start">
        <NextPrayerCard {...getNextPrayerProps(city, method, now)} />

        <Card aria-labelledby="jadwal">
          <SectionTitle id="jadwal">Jadwal salat hari ini</SectionTitle>
          <p className="mt-1 text-muted">
            {city.name}, {formatDay(today)}
          </p>
          <dl className="mt-3 divide-y divide-line">
            {schedule.map(({ key, name, time }) => (
              <div key={key} className={`flex min-h-12 items-center justify-between ${key === "sunrise" ? "text-muted" : ""}`}>
                <dt className={key === "sunrise" ? "" : "font-semibold"}>{name}</dt>
                <dd className="font-heading text-lg tabular-nums">
                  {formatClock(time, city.timezone)}{" "}
                  <span className="text-sm text-muted">{TIMEZONE_LABELS[city.timezone]}</span>
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-sm text-muted">
            Dihitung dengan metode {PRAYER_METHODS[method].label} ({PRAYER_METHODS[method].description}). Waktunya bisa berbeda 1
            sampai 2 menit dari jadwal resmi di daerahmu.{" "}
            <Link href="/settings#jadwal-salat" className="font-semibold text-link underline underline-offset-2">
              Ubah kota atau metode
            </Link>
          </p>
        </Card>
      </div>
      <p className="mt-7 max-w-2xl text-muted">
        Al-Qur’an, doa, dan zikir sedang disiapkan. Teksnya baru ditampilkan setelah sumbernya diperiksa.
      </p>
    </>
  );
}
