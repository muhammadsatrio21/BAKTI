"use client";

import { useState } from "react";
import { FormStatus } from "@/components/auth/FormStatus";
import { useAuthForm } from "@/components/auth/useAuthForm";
import { Button } from "@/components/ui/Button";
import { ChipGroup } from "@/components/ui/ChipGroup";
import { SelectInput } from "@/components/ui/SelectInput";
import { TextArea } from "@/components/ui/TextArea";
import { TextInput } from "@/components/ui/TextInput";
import type { FamilyContext } from "@/features/profile/options";
import { saveJournal } from "./actions";
import {
  getPrompts,
  JOURNAL_MAX,
  MOODS,
  PROMPTS,
  validateJournalBody,
  type Journal,
  type Mood,
  type Prompt,
} from "./config";
import { MOOD_ICONS } from "./moodIcons";
import { useDraft, type DraftStatus } from "./useDraft";

const MOOD_OPTIONS = {
  "": { label: "Tidak diisi" },
  ...Object.fromEntries(
    (Object.keys(MOODS) as Mood[]).map((id) => [id, { label: MOODS[id].label, Icon: MOOD_ICONS[id] }]),
  ),
};

const DRAFT_TEXT: Record<DraftStatus, string> = {
  idle: "Tulisanmu disimpan otomatis sebagai draf.",
  saving: "Menyimpan draf",
  saved: "Draf tersimpan",
  failed: "Draf belum tersimpan. Periksa koneksi internetmu.",
};

type JournalFormProps = {
  today: string;
  familyContext: FamilyContext;
  /** Diisi saat mengubah jurnal lama. */
  journal?: Journal;
  /** Tulisan terakhir yang belum disimpan. */
  draft?: string;
  /** Pertanyaan yang langsung terpilih untuk jurnal baru. */
  prompt?: Prompt;
};

export function JournalForm({ today, familyContext, journal, draft = "", prompt }: JournalFormProps) {
  const [mood, setMood] = useState<string>(journal?.mood ?? "");
  const { values, state, isPending, formProps, field } = useAuthForm({
    action: saveJournal,
    initialValues: {
      day: journal?.day ?? today,
      prompt: journal?.prompt ?? prompt ?? "",
      body: journal?.body ?? draft,
    } as Record<"day" | "prompt" | "body", string>,
    validators: {
      day: (value) => (value && value <= today ? undefined : "Pilih hari ini atau hari sebelumnya."),
      prompt: () => undefined,
      body: validateJournalBody,
    },
  });
  const { status, saveNow } = useDraft(values.body, !journal && !isPending);

  const prompts = {
    ...getPrompts(familyContext),
    // Pertanyaan lama tetap ada di daftar walau keadaan keluarganya kemudian diganti.
    ...(journal?.prompt && { [journal.prompt]: PROMPTS[journal.prompt] }),
    ...(prompt && { [prompt]: PROMPTS[prompt] }),
  };
  const body = field("body");

  return (
    <form {...formProps} className="space-y-5">
      {journal && <input type="hidden" name="id" value={journal.id} />}
      <SelectInput
        {...field("prompt")}
        label="Pertanyaan pemandu (boleh kosong)"
        placeholder="Menulis bebas"
        options={Object.entries(prompts).map(([value, { label }]) => ({ value, label }))}
        required={false}
      />
      <div>
        <TextArea
          {...body}
          onBlur={() => {
            body.onBlur();
            saveNow();
          }}
          label="Tulisanmu"
          rows={9}
          maxLength={JOURNAL_MAX}
        />
        {!journal && (
          <p role="status" className="mt-2 text-sm text-muted">
            {DRAFT_TEXT[status]}
          </p>
        )}
      </div>
      <ChipGroup
        name="mood"
        label="Suasana hati (boleh kosong)"
        type="radio"
        options={MOOD_OPTIONS}
        value={[mood]}
        onToggle={setMood}
      />
      <TextInput {...field("day")} label="Tanggal" type="date" max={today} />
      <FormStatus state={state} />
      <Button type="submit" isLoading={isPending} loadingText="Menyimpan">
        Simpan jurnal
      </Button>
    </form>
  );
}
