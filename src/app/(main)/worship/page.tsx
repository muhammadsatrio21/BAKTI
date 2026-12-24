import { BookOpen, CircleDotDashed, GraduationCap, HandsFolded, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, SectionTitle } from "@/components/ui/Card";
import { IconTile } from "@/components/ui/IconTile";
import { TIMEZONE_LABELS } from "@/features/prayer/cities";
import { NextPrayerCard } from "@/features/prayer/NextPrayerCard";
import { PrayerSetupCard } from "@/features/prayer/PrayerSetupCard";
import { PRAYER_METHODS, formatClock, getLocalDay, getPrayerTimes } from "@/features/prayer/times";
import { getNextPrayerProps, readPrayerSettings } from "@/features/prayer/view";
import { requireAccount } from "@/features/profile/account";
import { ContinueReadingCard } from "@/features/quran/ContinueReadingCard";
import { getReadingHistory } from "@/features/quran/queries";
import { isReviewed } from "@/features/quran/review";
import { formatDay } from "@/lib/dates";

export const metadata: Metadata = { title: "Ibadah" };

export default async function WorshipPage() {
  const { preferences } = await requireAccount();
  const settings = readPrayerSettings(preferences);
  const isIslamic = preferences.content === "islamic";
  const hasQuran = isIslamic && isReviewed("quran");
  const [lastRead] = hasQuran ? await getReadingHistory(1) : [];

  const features = isIslamic
    ? [
        ...(hasQuran ? [{ href: "/worship/quran", Icon: BookOpen, label: "Al-Qur’an" }] : []),
        { href: "/doa", Icon: HandsFolded, label: "Doa" },
        ...(isReviewed("dhikr") ? [{ href: "/worship/zikir", Icon: Sparkles, label: "Zikir" }] : []),
        { href: "/worship/tasbih", Icon: CircleDotDashed, label: "Tasbih" },
        { href: "/academy", Icon: GraduationCap, label: "Belajar" },
      ]
    : [];
  const worshipFeatures = isIslamic && (
    <div className="mb-7 space-y-5">
      {hasQuran && <ContinueReadingCard last={lastRead} />}
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(132px,1fr))] gap-3">
        {features.map((feature) => (
          <li key={feature.href}>
            <IconTile {...feature} layout="stack" />
          </li>
        ))}
      </ul>
    </div>
  );

  if (!settings) {
    return (
      <>
        <PageHeader title="Ibadah" subtitle="Temani perjalanan harianmu." />
        {worshipFeatures}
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
      {worshipFeatures}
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
    </>
  );
}
