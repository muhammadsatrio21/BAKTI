"use client";

import { useState } from "react";
import { FormStatus } from "@/components/auth/FormStatus";
import { useAuthForm } from "@/components/auth/useAuthForm";
import { Button } from "@/components/ui/Button";
import { ChipGroup } from "@/components/ui/ChipGroup";
import { TextArea } from "@/components/ui/TextArea";
import { TextInput } from "@/components/ui/TextInput";
import { saveActivity } from "./actions";
import { ACTIVITY_KINDS, validateNote, validateTitle, type ActivityKind } from "./config";
import type { Activity } from "./data";

type ActivityFormProps = { kinds: ActivityKind[]; day: string; activity?: Activity };

export function ActivityForm({ kinds, day, activity }: ActivityFormProps) {
  const [kind, setKind] = useState<ActivityKind>(activity?.kind ?? kinds[0]);
  const { state, isPending, formProps, field } = useAuthForm({
    action: saveActivity,
    initialValues: {
      title: activity?.title ?? "",
      day: activity?.day ?? day,
      at_time: activity?.at_time?.slice(0, 5) ?? "",
      note: activity?.note ?? "",
    },
    validators: {
      title: validateTitle,
      day: (value) => (value ? undefined : "Pilih tanggal."),
      at_time: () => undefined,
      note: validateNote,
    },
  });

  return (
    <form {...formProps} className="space-y-5">
      {activity && <input type="hidden" name="id" value={activity.id} />}
      <ChipGroup
        name="kind"
        label="Jenis"
        type="radio"
        options={Object.fromEntries(kinds.map((id) => [id, ACTIVITY_KINDS[id]]))}
        value={[kind]}
        onToggle={(id) => setKind(id as ActivityKind)}
      />
      <TextInput {...field("title")} label="Judul" placeholder={ACTIVITY_KINDS[kind].example} maxLength={80} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextInput {...field("day")} label="Tanggal" type="date" />
        <TextInput {...field("at_time")} label="Jam (boleh kosong)" type="time" required={false} />
      </div>
      <TextArea {...field("note")} label="Catatan (boleh kosong)" required={false} />
      <FormStatus state={state} />
      <Button type="submit" isLoading={isPending} loadingText="Menyimpan">
        Simpan agenda
      </Button>
    </form>
  );
}
