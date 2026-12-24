import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { LinkRow } from "@/components/ui/LinkRow";
import { GROUPS, KINDS, getAvailableKinds, getReminderHome } from "@/features/care/config";
import { ReminderForm } from "@/features/care/ReminderForm";
import { requireAccount } from "@/features/profile/account";
import { isOption } from "@/features/profile/options";
import { getToday, isDay } from "@/lib/dates";

export const metadata: Metadata = { title: "Tambah pengingat" };

export default async function NewReminderPage({ searchParams }: PageProps<"/family/care/reminders/new">) {
  const { preferences } = await requireAccount();
  const { jenis, kelompok, tanggal } = await searchParams;

  const today = getToday(preferences.timezone);
  const startsOn = isDay(tanggal) && tanggal > today ? tanggal : today;
  const group = typeof kelompok === "string" && isOption(GROUPS, kelompok) ? kelompok : "semua";
  const choices = getAvailableKinds(preferences).filter((kind) => GROUPS[group].kinds.includes(kind));
  const kind = typeof jenis === "string" && isOption(KINDS, jenis) ? jenis : choices.length === 1 ? choices[0] : undefined;

  if (!kind) {
    return (
      <>
        <PageHeader
          isNarrow
          title="Tambah pengingat"
          subtitle="Pilih jenisnya."
          back={{ href: `/family/care/agenda?jenis=${group}`, label: "Agenda" }}
        />
        <ul className="mx-auto max-w-reading space-y-3">
          {(choices.length ? choices : getAvailableKinds(preferences)).map((choice) => (
            <li key={choice}>
              <LinkRow
                href={`/family/care/reminders/new?jenis=${choice}&tanggal=${startsOn}`}
                Icon={KINDS[choice].Icon}
                label={KINDS[choice].label}
              />
            </li>
          ))}
        </ul>
      </>
    );
  }

  return (
    <>
      <PageHeader
        isNarrow
        title="Tambah pengingat"
        subtitle={KINDS[kind].label}
        back={{ href: getReminderHome(kind), label: "Kembali" }}
      />
      <Card className="mx-auto max-w-reading">
        <ReminderForm key={kind} kind={kind} startsOn={startsOn} />
      </Card>
    </>
  );
}
