import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { ActivityForm } from "@/features/family-room/ActivityForm";
import { getActivityKinds } from "@/features/family-room/config";
import { getFamily } from "@/features/family-room/data";
import { requireAccount } from "@/features/profile/account";
import { getToday, isDay } from "@/lib/dates";

export const metadata: Metadata = { title: "Tambah agenda keluarga" };

export default async function NewActivityPage({ searchParams }: PageProps<"/family/room/activities/new">) {
  const [{ preferences }, family] = await Promise.all([requireAccount(), getFamily()]);
  if (!family) redirect("/family/room");
  const { tanggal } = await searchParams;
  const day = isDay(tanggal) ? tanggal : getToday(preferences.timezone);

  return (
    <>
      <PageHeader
        isNarrow
        title="Tambah agenda"
        subtitle="Semua anggota ruang bisa melihatnya."
        back={{ href: `/family/room/agenda?tanggal=${day}`, label: "Kalender keluarga" }}
      />
      <Card className="mx-auto max-w-reading">
        <ActivityForm kinds={getActivityKinds(preferences.content)} day={day} />
      </Card>
    </>
  );
}
