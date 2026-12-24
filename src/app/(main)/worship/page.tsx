import {
  BookMarked,
  BookOpen,
  ChevronRight,
  CircleDotDashed,
  GraduationCap,
  HandsFolded,
  Sparkles,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SproutScene } from "@/components/brand/Illustrations";
import { TasbihBeads } from "@/components/brand/TasbihBeads";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, SectionTitle } from "@/components/ui/Card";
import { TileGrid } from "@/components/ui/TileGrid";
import { TIMEZONE_LABELS } from "@/features/prayer/cities";
import { NextPrayerCard } from "@/features/prayer/NextPrayerCard";
import { PrayerSetupCard } from "@/features/prayer/PrayerSetupCard";
import { PRAYER_METHODS, formatClock, getLocalDay, getPrayerTimes } from "@/features/prayer/times";
import { getNextPrayerProps, readPrayerSettings } from "@/features/prayer/view";
import { requireAccount } from "@/features/profile/account";
import { ContinueReadingCard } from "@/features/quran/ContinueReadingCard";
import { getReadingHistory } from "@/features/quran/queries";
import { isReviewed } from "@/features/quran/review";
import { RamadanLink } from "@/features/ramadan/RamadanLink";
import { formatDay } from "@/lib/dates";

export const metadata: Metadata = { title: "Ibadah" };

export default async function WorshipPage() {
  const { preferences } = await requireAccount();
  const settings = readPrayerSettings(preferences);
  const isIslamic = preferences.content === "islamic";
  const hasQuran = isIslamic && isReviewed("quran");
  const hasDhikr = isIslamic && isReviewed("dhikr");
  const [lastRead] = hasQuran ? await getReadingHistory(1) : [];
  const now = new Date();

  const tiles = [
    ...(hasQuran ? [{ href: "/worship/quran", Icon: BookOpen, label: "Al-Qur’an" }] : []),
    { href: "/doa", Icon: HandsFolded, label: "Doa" },
    ...(hasDhikr ? [{ href: "/worship/zikir", Icon: Sparkles, label: "Zikir" }] : []),
    { href: "/worship/tasbih", Icon: CircleDotDashed, label: "Tasbih" },
    { href: "/academy", Icon: GraduationCap, label: "Belajar" },
    ...(isReviewed("stories") ? [{ href: "/stories", Icon: BookMarked, label: "Kisah" }] : []),
  ];

  return (
    <>
      <PageHeader title="Ibadah" subtitle="Temani perjalanan harianmu." />
      <div className="space-y-5 md:space-y-7">
        <div className={hasQuran ? "page-split gap-y-5" : ""}>
          {hasQuran && <ContinueReadingCard last={lastRead} />}
          {settings ? (
            <NextPrayerCard {...getNextPrayerProps(settings.city, settings.method, now)} />
          ) : (
            <PrayerSetupCard />
          )}
        </div>

        {isIslamic && <TileGrid label="Fitur ibadah" tiles={tiles} />}
        <RamadanLink />

        <div className={`grid gap-5 lg:items-start lg:gap-6 xl:gap-8 ${settings && isIslamic ? "lg:grid-cols-2" : ""}`}>
          {settings && <PrayerSchedule {...settings} now={now} />}
          {isIslamic && (
            <div className={`grid gap-5 ${settings ? "" : "lg:grid-cols-2"}`}>
              <DoaCard />
              {hasDhikr && <DhikrCard />}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

type PrayerScheduleProps = NonNullable<ReturnType<typeof readPrayerSettings>> & { now: Date };

function PrayerSchedule({ city, method, now }: PrayerScheduleProps) {
  const today = getLocalDay(now, city.timezone);
  const schedule = getPrayerTimes(city, method, today);
  // Terbit hanya penanda akhir waktu Subuh, bukan waktu salat.
  const nextKey = schedule.find(({ key, time }) => key !== "sunrise" && time > now)?.key;

  return (
    <Card aria-labelledby="jadwal">
      <SectionTitle id="jadwal">Jadwal salat hari ini</SectionTitle>
      <p className="mt-1 text-muted">
        {city.name}, {formatDay(today)}
      </p>
      <dl className="mt-3">
        {schedule.map(({ key, name, time }) => {
          const isNext = key === nextKey;
          return (
            <div
              key={key}
              className={`-mx-2 flex min-h-12 items-center justify-between px-2 ${
                isNext ? "rounded-input bg-primary-soft font-bold" : "border-b border-line last:border-b-0"
              } ${key === "sunrise" ? "text-muted" : ""}`}
            >
              <dt className={key === "sunrise" ? "" : "font-semibold"}>
                {name}
                {isNext && <span className="sr-only">, salat berikutnya</span>}
              </dt>
              <dd className="font-heading text-lg tabular-nums">
                {formatClock(time, city.timezone)}{" "}
                <span className="text-sm font-normal text-muted">{TIMEZONE_LABELS[city.timezone]}</span>
              </dd>
            </div>
          );
        })}
      </dl>
      <p className="mt-3 text-sm text-muted">
        Dihitung dengan metode {PRAYER_METHODS[method].label} ({PRAYER_METHODS[method].description}). Waktunya bisa
        berbeda 1 sampai 2 menit dari jadwal resmi di daerahmu.{" "}
        <Link href="/settings#jadwal-salat" className="font-semibold text-link underline underline-offset-2">
          Ubah kota atau metode
        </Link>
      </p>
    </Card>
  );
}

function DoaCard() {
  return (
    <section
      aria-labelledby="doa-orang-tua"
      className="relative isolate overflow-hidden rounded-hero border border-line bg-primary-soft p-5 shadow-card xl:p-6"
    >
      <SproutScene level={1} className="absolute right-0 bottom-0 -z-10 h-full max-h-52 w-[44%] max-w-64" />
      <SectionTitle id="doa-orang-tua">Doa untuk orang tua</SectionTitle>
      <p className="mt-2 max-w-[68%] text-muted">Kumpulan doa untuk kebaikan kedua orang tua.</p>
      <Link
        href="/doa"
        className="group mt-5 inline-flex min-h-12 items-center gap-1.5 rounded-button bg-gold px-5 font-heading font-semibold text-on-gold transition-transform active:scale-[0.97]"
      >
        Buka koleksi doa
        <ChevronRight aria-hidden size={19} className="transition-transform duration-200 group-hover:translate-x-0.5" />
      </Link>
    </section>
  );
}

function DhikrCard() {
  return (
    <Link
      href="/worship/zikir"
      className="card-link flex items-center gap-4 rounded-hero border border-line bg-surface p-5 shadow-card xl:p-6"
    >
      <span className="min-w-0 flex-1">
        <span className="block font-heading text-[1.375rem] leading-tight font-semibold tracking-[-0.01em]">Zikir</span>
        <span className="mt-2 block text-muted">
          Bacaan pagi, petang, dan setelah salat dari hadis yang jelas sumbernya.
        </span>
      </span>
      <TasbihBeads className="nudge w-20 shrink-0 md:w-24" />
    </Link>
  );
}
