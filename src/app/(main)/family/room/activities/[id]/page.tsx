import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { ConfirmAction } from "@/components/ui/ConfirmAction";
import { deleteActivity } from "@/features/family-room/actions";
import { ActivityForm } from "@/features/family-room/ActivityForm";
import { getActivityKinds } from "@/features/family-room/config";
import { getActivity } from "@/features/family-room/data";
import { requireAccount } from "@/features/profile/account";
import { isGrownUp } from "@/features/profile/options";

export const metadata: Metadata = { title: "Ubah agenda keluarga" };

export default async function EditActivityPage({ params }: PageProps<"/family/room/activities/[id]">) {
  const { user, profile, preferences } = await requireAccount();
  const { id } = await params;
  const activity = /^[0-9a-f-]{36}$/i.test(id) ? await getActivity(id) : null;
  if (!activity || !(isGrownUp(profile.age_group) || activity.created_by === user.id)) redirect("/family/room/agenda");

  const kinds = getActivityKinds(preferences.content);
  return (
    <>
      <PageHeader
        isNarrow
        title="Ubah agenda"
        back={{ href: `/family/room/agenda?tanggal=${activity.day}`, label: "Kalender keluarga" }}
      />
      <div className="mx-auto max-w-reading space-y-5">
        <Card>
          <ActivityForm
            kinds={kinds.includes(activity.kind) ? kinds : [...kinds, activity.kind]}
            day={activity.day}
            activity={activity}
          />
        </Card>
        <ConfirmAction
          label="Hapus agenda"
          question="Agenda ini akan dihapus untuk semua anggota."
          confirmLabel="Hapus"
          action={deleteActivity.bind(null, activity.id)}
        />
      </div>
    </>
  );
}
