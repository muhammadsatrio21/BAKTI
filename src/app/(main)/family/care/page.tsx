import { BookOpen, Lock } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { HeroPill, HeroScene } from "@/components/brand/HeroScene";
import { SCENES } from "@/components/brand/scenes";
import { PageHeader } from "@/components/layout/PageHeader";
import { SectionTitle } from "@/components/ui/Card";
import { IconTile } from "@/components/ui/IconTile";
import { LinkRow } from "@/components/ui/LinkRow";
import { getAgenda } from "@/features/care/agenda";
import { getLoggedIds, getReminders, getSnoozes } from "@/features/care/data";
import { ReminderCard } from "@/features/care/ReminderCard";
import { getFamilySpace } from "@/features/care/space";
import { requireAccount } from "@/features/profile/account";
import { getToday } from "@/lib/dates";

export const metadata: Metadata = { title: "Bhakti Care" };

export default async function CarePage() {
  const { preferences } = await requireAccount();
  const today = getToday(preferences.timezone);
  const [reminders, logged, snoozes] = await Promise.all([getReminders(), getLoggedIds(today), getSnoozes(today)]);
  const agenda = getAgenda(reminders, today, snoozes);
  const { family_context: context } = preferences;
  const space = getFamilySpace(preferences);
  const isChosen = context === "apart" || context === "passed";

  return (
    <>
      <PageHeader title="Bhakti Care" back={{ href: "/family", label: "Keluarga" }} />
      <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
        <div className="space-y-8">
          <HeroScene image={SCENES.parents} size="tall" imageWidth="max-w-[88%]">
            <HeroPill>
              <Lock aria-hidden size={17} />
              Ruang pribadi
            </HeroPill>
            <h2 className="mt-4 font-heading text-[1.625rem] leading-tight font-semibold text-balance @max-[17.1rem]:text-[1.1875rem] @max-[12rem]:text-[1.05rem] @md:text-[1.875rem]">
              {space.title}
            </h2>
          </HeroScene>
          {space.message && <p className="-mt-3 leading-relaxed text-muted">{space.message}</p>}

          <section aria-labelledby="pendampingan">
            <SectionTitle id="pendampingan" className="mb-4">
              {space.section}
            </SectionTitle>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(8.75rem,1fr))] gap-3">
              {space.tiles.map(({ href, Icon, label }) => (
                <li key={label}>
                  <IconTile href={href} Icon={Icon} label={label} />
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-muted">Hanya kamu yang bisa melihat isi halaman ini.</p>
          </section>

          {isChosen && (
            <div className="space-y-3">
              {space.lesson && (
                <LinkRow
                  href={`/academy/${space.lesson.id}`}
                  Icon={BookOpen}
                  label={space.lesson.label}
                  description="Bacaan singkat"
                />
              )}
              <p className="text-sm text-muted">
                Isi halaman ini mengikuti keadaan keluarga yang kamu pilih.{" "}
                <Link href="/settings#profil" className="font-semibold text-link underline underline-offset-2">
                  Ubah pilihan
                </Link>
              </p>
            </div>
          )}
        </div>

        <section aria-labelledby="agenda-hari-ini">
          <SectionTitle id="agenda-hari-ini" className="mb-4">
            Agenda hari ini
          </SectionTitle>
          {agenda.length === 0 ? (
            <p className="text-muted">
              Belum ada agenda hari ini.{" "}
              <Link href="/family/care/reminders/new" className="font-semibold text-link underline underline-offset-2">
                Tambah pengingat
              </Link>
            </p>
          ) : (
            <ul className="space-y-3">
              {agenda.map((reminder) => (
                <ReminderCard
                  key={reminder.id}
                  reminder={reminder}
                  day={today}
                  isLogged={logged.has(reminder.id)}
                  canLog
                  canSnooze
                />
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
