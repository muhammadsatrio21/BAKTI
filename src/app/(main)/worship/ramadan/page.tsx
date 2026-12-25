import {
  BookMarked,
  BookOpen,
  CalendarDays,
  HandsFolded,
  NotebookPen,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, SectionTitle } from "@/components/ui/Card";
import { LinkButton } from "@/components/ui/LinkButton";
import { LinkRow } from "@/components/ui/LinkRow";
import { TileGrid } from "@/components/ui/TileGrid";
import { TIMEZONE_LABELS } from "@/features/prayer/cities";
import { PrayerSetupCard } from "@/features/prayer/PrayerSetupCard";
import { formatClock } from "@/features/prayer/times";
import { readPrayerSettings } from "@/features/prayer/view";
import { isReviewed } from "@/features/quran/review";
import { requireRamadanAccount } from "@/features/ramadan/access";
import {
  getActivities,
  getDayNumber,
  getFastingTimes,
  getMoments,
  getRamadanDays,
  IMSAK_MINUTES,
  summarize,
} from "@/features/ramadan/config";
import { getCurrentRamadan, getRamadanLogs } from "@/features/ramadan/data";
import { KindnessCard } from "@/features/ramadan/KindnessCard";
import { FastingHero, RamadanHeroFrame } from "@/features/ramadan/RamadanHero";
import { TilawahCard } from "@/features/ramadan/TilawahCard";
import { formatDay, formatWeekdayLong } from "@/lib/dates";

export const metadata: Metadata = { title: "Mode Ramadan" };

export default async function RamadanPage({ searchParams }: PageProps<"/worship/ramadan">) {
  const { profile, preferences } = await requireRamadanAccount();
  const [{ today, estimate, goal, goals, range, phase }, allLogs, { hari }] = await Promise.all([
    getCurrentRamadan(),
    getRamadanLogs(),
    searchParams,
  ]);
  const prayer = readPrayerSettings(preferences);
  const now = new Date();
  const days = getRamadanDays(range);
  const todayNumber = getDayNumber(today, range.starts_on);

  // Hari yang dilihat: pilihan pengguna, atau hari ini, atau hari pertama jika Ramadan belum mulai.
  const requested = typeof hari === "string" && /^\d{1,2}$/.test(hari) ? Number(hari) : 0;
  const number = requested >= 1 && requested <= range.days ? requested : Math.min(Math.max(todayNumber, 1), range.days);
  const day = days[number - 1];
  const logs = allLogs.filter(({ hijri_year }) => hijri_year === estimate.year);
  const dayLogs = logs.filter((log) => log.day === day);
  const loggedDays = new Set(logs.map((log) => log.day));
  const summary = summarize(logs);
  const history = goals.filter(({ hijri_year }) => hijri_year !== estimate.year);

  return (
    <>
      <PageHeader
        title="Mode Ramadan"
        subtitle="Tenang beribadah, dekat dengan keluarga."
        back={{ href: "/worship", label: "Ibadah" }}
      />
      <div className="page-split lg:items-start">
        <div className="space-y-6">
          {phase === "during" && prayer ? (
            <FastingHero
              eyebrow={`Hari ke-${todayNumber}, Ramadan ${estimate.year} H`}
              moments={getMoments(prayer.city, prayer.method, today, range)}
              city={prayer.city.name}
              now={now.getTime()}
            />
          ) : (
            <RamadanHeroFrame
              eyebrow={`Ramadan ${estimate.year} H`}
              title={
                phase === "before"
                  ? `${1 - todayNumber} hari lagi`
                  : phase === "during"
                    ? `Hari ke-${todayNumber}`
                    : "Semoga menjadi bekal kebaikan"
              }
            >
              {phase === "before" && (
                <p className="mt-2 max-w-[62%] text-on-hero-muted">
                  {goal ? "Mulai" : "Perkiraan mulai"} {formatDay(range.starts_on)}
                </p>
              )}
            </RamadanHeroFrame>
          )}

          {!goal && phase !== "after" && (
            <Card aria-labelledby="atur">
              <SectionTitle id="atur">Atur Ramadanmu</SectionTitle>
              <p className="mt-1.5 text-muted">
                Tanggal di atas masih perkiraan kalender dan bisa berbeda satu hari. Pilih tanggal 1 Ramadan yang kamu
                ikuti, lalu tentukan target tilawah dan pengingat jika mau.
              </p>
              <LinkButton href="/worship/ramadan/pengaturan" className="mt-4 w-full sm:w-auto">
                Atur sekarang
              </LinkButton>
            </Card>
          )}

          {prayer ? <TimesCard prayer={prayer} day={day} number={number} isEstimate={!goal} /> : <PrayerSetupCard />}

          <section aria-labelledby="kalender">
            <SectionTitle id="kalender" className="mb-3">
              {range.days} hari Ramadan
            </SectionTitle>
            <ol className="grid grid-cols-6 gap-1.5 sm:grid-cols-10 sm:gap-2">
              {days.map((date, index) => (
                <li key={date}>
                  <Link
                    href={`/worship/ramadan?hari=${index + 1}`}
                    scroll={false}
                    aria-current={date === day ? "date" : undefined}
                    aria-label={`Hari ke-${index + 1}, ${formatWeekdayLong(date)}${date === today ? ", hari ini" : ""}${loggedDays.has(date) ? ", ada catatan" : ""}`}
                    className={`flex min-h-12 flex-col items-center justify-center rounded-input border tabular-nums transition-colors ${
                      date === day
                        ? "border-action bg-action font-semibold text-on-action"
                        : `bg-surface hover:border-input-line ${date === today ? "border-gold" : "border-line"} ${date > today ? "text-muted" : ""}`
                    }`}
                  >
                    {index + 1}
                    <span aria-hidden className={`size-1.5 rounded-full ${loggedDays.has(date) ? "bg-current" : ""}`} />
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="space-y-5">
          {goal && day <= today && (
            <>
              <TilawahCard
                key={`tilawah-${day}`}
                year={estimate.year}
                day={day}
                pages={dayLogs.find(({ kind }) => kind === "tilawah")?.amount ?? 0}
                target={goal.pages_per_day}
                total={summary.pages}
              />
              <KindnessCard
                key={`kebaikan-${day}`}
                year={estimate.year}
                day={day}
                kinds={getActivities(profile.age_group, preferences.family_context)}
                done={dayLogs.map(({ kind }) => kind)}
              />
            </>
          )}
          {goal && phase !== "before" && logs.length > 0 && (
            <Card aria-labelledby="rangkuman">
              <SectionTitle id="rangkuman">Rangkuman</SectionTitle>
              <p className="mt-2">
                {summary.pages} halaman tilawah dalam {summary.readingDays} hari, dan {summary.kindnessDays} hari dengan
                kebaikan yang dicatat.
              </p>
              <p className="mt-2 text-sm text-muted">
                Hanya untuk kamu lihat sendiri. Angka ini bukan ukuran ibadahmu.
              </p>
            </Card>
          )}
          <TileGrid
            label="Teman ibadah"
            tiles={[
              ...(isReviewed("quran") ? [{ href: "/worship/quran", Icon: BookOpen, label: "Al-Qur’an" }] : []),
              { href: "/doa", Icon: HandsFolded, label: "Doa" },
              ...(isReviewed("dhikr") ? [{ href: "/worship/zikir", Icon: Sparkles, label: "Zikir" }] : []),
              ...(isReviewed("stories") ? [{ href: "/stories", Icon: BookMarked, label: "Kisah" }] : []),
            ]}
          />
          <div className="space-y-3">
            <LinkRow
              href="/worship/ramadan/imsakiyah"
              Icon={CalendarDays}
              label="Jadwal imsakiyah"
              description="Sebulan penuh, bisa dicetak"
            />
            <LinkRow
              href="/journal/new?pertanyaan=ramadan"
              Icon={NotebookPen}
              label="Jurnal Ramadan"
              description="Tulisan pribadi, hanya untukmu"
            />
            <LinkRow
              href="/worship/ramadan/pengaturan"
              Icon={SlidersHorizontal}
              label="Atur Ramadan"
              description="Tanggal, target tilawah, dan pengingat"
            />
          </div>
          {history.length > 0 && (
            <Card aria-labelledby="riwayat">
              <SectionTitle id="riwayat">Ramadan sebelumnya</SectionTitle>
              <dl className="mt-2 divide-y divide-line">
                {history.map(({ hijri_year }) => {
                  const { pages, kindnessDays } = summarize(allLogs.filter((log) => log.hijri_year === hijri_year));
                  return (
                    <div key={hijri_year} className="flex flex-wrap justify-between gap-x-4 py-2.5">
                      <dt className="font-semibold">{hijri_year} H</dt>
                      <dd className="text-muted">
                        {pages} halaman, {kindnessDays} hari kebaikan
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}

type TimesCardProps = {
  prayer: NonNullable<ReturnType<typeof readPrayerSettings>>;
  day: string;
  number: number;
  isEstimate: boolean;
};

function TimesCard({ prayer: { city, method }, day, number, isEstimate }: TimesCardProps) {
  const times = getFastingTimes(city, method, day);
  const rows = [
    { label: "Imsak", note: `${IMSAK_MINUTES} menit sebelum Subuh, untuk berhati-hati`, time: times.imsak },
    { label: "Subuh", note: "Puasa dimulai", time: times.fajr },
    { label: "Magrib", note: "Waktu berbuka", time: times.maghrib },
    { label: "Isya", note: "Sebelum tarawih", time: times.isha },
  ];
  return (
    <Card aria-labelledby="jadwal-hari">
      <SectionTitle id="jadwal-hari">Hari ke-{number}</SectionTitle>
      <p className="mt-1 text-muted">
        {formatWeekdayLong(day)}, {city.name}
        {isEstimate && " (perkiraan)"}
      </p>
      <dl className="mt-3 divide-y divide-line">
        {rows.map(({ label, note, time }) => (
          <div key={label} className="flex min-h-14 items-center justify-between gap-3 py-2">
            <dt>
              <span className="block font-semibold">{label}</span>
              <span className="block text-sm text-muted">{note}</span>
            </dt>
            <dd className="font-heading text-lg whitespace-nowrap tabular-nums">
              {formatClock(time, city.timezone)}{" "}
              <span className="text-sm font-normal text-muted">{TIMEZONE_LABELS[city.timezone]}</span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-muted">
        Dihitung dari kotamu dan bisa berbeda 1 sampai 2 menit dari jadwal resmi. Ikuti azan atau jadwal masjid setempat
        jika berbeda.
      </p>
    </Card>
  );
}
