import { CalendarPlus, HandsFolded, Lock, MapPin, NotebookPen, Phone, Pill } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { HeroPill, HeroScene } from "@/components/brand/HeroScene";
import { SCENES } from "@/components/brand/scenes";
import { PageHeader } from "@/components/layout/PageHeader";
import { SectionTitle } from "@/components/ui/Card";
import { IconTile } from "@/components/ui/IconTile";
import { getAgenda } from "@/features/care/agenda";
import { getAvailableKinds } from "@/features/care/config";
import { getLoggedIds, getReminders } from "@/features/care/data";
import { ReminderCard } from "@/features/care/ReminderCard";
import { requireAccount } from "@/features/profile/account";
import { getToday } from "@/lib/dates";

export const metadata: Metadata = { title: "Bhakti Care" };

export default async function CarePage() {
  const { preferences } = await requireAccount();
  const today = getToday(preferences.timezone);
  const [reminders, logged] = await Promise.all([getReminders(), getLoggedIds(today)]);
  const agenda = getAgenda(reminders, today);
  const kinds = getAvailableKinds(preferences);

  const tiles = [
    {
      href: "/family/care/agenda?jenis=kesehatan",
      Icon: Pill,
      label: "Pengingat Obat",
      isShown: kinds.includes("medicine"),
    },
    {
      href: "/family/care/agenda?jenis=kesehatan",
      Icon: CalendarPlus,
      label: "Jadwal Kontrol",
      isShown: kinds.includes("checkup"),
    },
    { href: "/family/care/contacts", Icon: Phone, label: "Hubungi Orang Tua", isShown: kinds.includes("contact") },
    { href: "/family/care/agenda?jenis=kunjungan", Icon: MapPin, label: "Jadwal Kunjungan", isShown: true },
    { href: "/family/care/notes", Icon: NotebookPen, label: "Catatan Perhatian", isShown: true },
    { href: "/doa", Icon: HandsFolded, label: "Doa Orang Tua", isShown: kinds.includes("prayer") },
  ].filter(({ isShown }) => isShown);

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
            <h2 className="mt-4 font-heading text-[1.625rem] leading-tight font-semibold text-balance @max-[250px]:text-xl @md:text-[1.875rem]">
              Orang tua tercinta
            </h2>
          </HeroScene>

          <section aria-labelledby="pendampingan">
            <SectionTitle id="pendampingan" className="mb-4">
              Pendampingan
            </SectionTitle>
            <ul className="grid grid-cols-2 gap-3">
              {tiles.map(({ href, Icon, label }) => (
                <li key={label}>
                  <IconTile href={href} Icon={Icon} label={label} />
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-muted">Hanya kamu yang bisa melihat isi halaman ini.</p>
          </section>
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
                <ReminderCard key={reminder.id} reminder={reminder} day={today} isLogged={logged.has(reminder.id)} canLog />
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
