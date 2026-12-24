import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { ConfirmAction } from "@/components/ui/ConfirmAction";
import { deleteReminder, setReminderActive } from "@/features/care/actions";
import { KINDS, getReminderHome } from "@/features/care/config";
import { getReminder } from "@/features/care/data";
import { ReminderForm } from "@/features/care/ReminderForm";
import { ReminderToggle } from "@/features/care/ReminderToggle";
import { requireAccount } from "@/features/profile/account";

export const metadata: Metadata = { title: "Ubah pengingat" };

export default async function ReminderPage({ params }: PageProps<"/family/care/reminders/[id]">) {
  await requireAccount();
  const { id } = await params;
  const reminder = /^[0-9a-f-]{36}$/i.test(id) ? await getReminder(id) : null;
  if (!reminder) redirect("/family/care");

  return (
    <>
      <PageHeader
        isNarrow
        title="Ubah pengingat"
        subtitle={KINDS[reminder.kind].label}
        back={{ href: getReminderHome(reminder.kind), label: "Kembali" }}
      />
      <div className="mx-auto max-w-reading space-y-5">
        <Card className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-semibold">Pengingat aktif</p>
          <ReminderToggle
            label="Pengingat aktif"
            isOn={reminder.is_active}
            action={setReminderActive.bind(null, reminder.id)}
          />
        </Card>
        <Card>
          <ReminderForm kind={reminder.kind} startsOn={reminder.starts_on} reminder={reminder} />
        </Card>
        <ConfirmAction
          label="Hapus pengingat"
          question="Pengingat ini dan catatan selesainya akan dihapus."
          confirmLabel="Hapus"
          action={deleteReminder.bind(null, reminder.id)}
        />
      </div>
    </>
  );
}
