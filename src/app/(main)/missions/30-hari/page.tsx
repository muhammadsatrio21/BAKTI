import { Check } from "lucide-react";
import type { Metadata } from "next";
import { BotanicalSprig } from "@/components/brand/BotanicalSprig";
import { HeroPill, HeroScene } from "@/components/brand/HeroScene";
import { SCENES } from "@/components/brand/scenes";
import { PageHeader } from "@/components/layout/PageHeader";
import { SectionTitle } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { ChallengeMission, StartChallengeButton } from "@/features/challenge/ChallengeMission";
import { CHALLENGE_LENGTH, getChallenge } from "@/features/challenge/data";
import { requireAccount } from "@/features/profile/account";
import { getToday } from "@/lib/dates";

export const metadata: Metadata = { title: "30 Hari Berbakti" };

export default async function ChallengePage() {
  const { preferences } = await requireAccount();
  const challenge = await getChallenge();
  const today = getToday(preferences.timezone);

  const done = challenge?.days.filter(({ done_on }) => done_on !== null).length ?? 0;
  const isDoneToday = challenge?.days.some(({ done_on }) => done_on === today) ?? false;
  const next = challenge?.days.find(({ done_on }) => done_on === null);
  const dayNumber = isDoneToday || !next ? done : next.day_no;

  const heading = !challenge
    ? "Mulai kapan pun kamu siap"
    : challenge.isCompleted
      ? "Tantangan selesai"
      : isDoneToday
        ? "Misi hari ini selesai"
        : "Misi hari ini";

  return (
    <>
      <PageHeader title="30 Hari Berbakti" back={{ href: "/missions", label: "Misi" }} />
      {/* Di HP: spanduk, petak hari, lalu misi. Di layar lebar petak hari pindah ke kolom kanan. */}
      <div className="grid gap-6 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:items-start">
        <HeroScene image={SCENES.calendar}>
          <p className="leading-snug sm:text-lg">Berbakti setiap hari, membiasakan kebaikan.</p>
          {challenge && (
            <>
              <p className="mt-4">
                <HeroPill>
                  Hari {dayNumber} dari {CHALLENGE_LENGTH}
                </HeroPill>
              </p>
              <div className="mt-4 flex items-center gap-2.5">
                <ProgressBar
                  percent={Math.round((done / CHALLENGE_LENGTH) * 100)}
                  label="Hari yang sudah selesai"
                  tone="hero"
                  className="flex-1"
                />
                <span className="text-sm tabular-nums">
                  {done}/{CHALLENGE_LENGTH}
                </span>
              </div>
            </>
          )}
        </HeroScene>

        <ol
          aria-label="Tiga puluh hari tantangan"
          className="grid grid-cols-5 gap-2 rounded-card border border-line bg-surface p-3 shadow-card sm:gap-2.5 sm:p-4 lg:col-start-2 lg:row-span-2 lg:row-start-1"
        >
          {Array.from({ length: CHALLENGE_LENGTH }, (_, index) => index + 1).map((day) => {
            const isDone = day <= done;
            const isNext = !isDone && day === next?.day_no;
            return (
              <li
                key={day}
                aria-current={isNext ? "step" : undefined}
                className={`flex min-h-13 flex-col items-center justify-center rounded-input border leading-tight font-semibold tabular-nums ${
                  isDone
                    ? "border-transparent bg-primary-soft"
                    : isNext
                      ? "border-2 border-gold bg-gold/25"
                      : "border-line"
                }`}
              >
                {day}
                {isDone && <Check aria-hidden size={18} strokeWidth={2.6} className="text-link" />}
                {isDone && <span className="sr-only">selesai</span>}
              </li>
            );
          })}
        </ol>

        <section
          aria-labelledby="misi-tantangan"
          className="relative isolate space-y-5 overflow-hidden rounded-hero border border-line bg-primary-soft p-5 shadow-card"
        >
          <BotanicalSprig className="absolute top-2 -right-px -z-10 w-16 opacity-80" />
          <SectionTitle id="misi-tantangan">{heading}</SectionTitle>
          {!challenge ? (
            <>
              <p className="max-w-[85%]">
                Setiap hari ada satu kebaikan kecil untuk orang tua. Kalau ada hari yang terlewat, tantanganmu tetap berjalan dari
                hari terakhir.
              </p>
              <StartChallengeButton label="Mulai tantangan" />
            </>
          ) : challenge.isCompleted ? (
            <>
              <p className="max-w-[85%]">Tiga puluh kebaikan sudah kamu jalani. Semoga terus menjadi kebiasaan.</p>
              <StartChallengeButton label="Mulai lagi dari hari pertama" />
            </>
          ) : isDoneToday || !next ? (
            <p className="max-w-[85%]">Terima kasih sudah berbuat baik hari ini. Hari ke-{done + 1} terbuka besok.</p>
          ) : (
            <ChallengeMission key={`${next.day_no}:${next.mission.title}`} mission={next.mission} />
          )}
        </section>
      </div>
    </>
  );
}
