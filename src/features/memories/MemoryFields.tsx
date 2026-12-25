"use client";

import { ChipGroup } from "@/components/ui/ChipGroup";
import { TextArea } from "@/components/ui/TextArea";
import { TextInput } from "@/components/ui/TextInput";
import {
  BODY_MAX,
  MEMORY_CATEGORIES,
  TITLE_MAX,
  type DetailErrors,
  type MemoryCategory,
  type MemoryDetails,
  type MemoryKind,
} from "./config";

type MemoryFieldsProps = {
  kind: MemoryKind;
  value: MemoryDetails;
  errors: DetailErrors;
  today: string;
  onChange: (value: Partial<MemoryDetails>) => void;
};

/** Isian yang sama untuk kenangan baru dan saat mengubahnya. */
export function MemoryFields({ kind, value, errors, today, onChange }: MemoryFieldsProps) {
  const isNote = kind === "catatan";
  return (
    <>
      <TextInput
        name="title"
        label="Judul"
        placeholder="Misalnya: Pulang bersama keluarga"
        maxLength={TITLE_MAX}
        value={value.title}
        error={errors.title}
        onChange={(event) => onChange({ title: event.target.value })}
      />
      <TextArea
        name="body"
        label={isNote ? "Isi catatan" : "Cerita singkat (opsional)"}
        rows={isNote ? 8 : 3}
        maxLength={BODY_MAX}
        value={value.body}
        error={errors.body}
        onChange={(event) => onChange({ body: event.target.value })}
      />
      <TextInput
        name="happened_on"
        label="Tanggal kenangan"
        type="date"
        min="1900-01-01"
        max={today}
        value={value.happened_on}
        error={errors.happened_on}
        onChange={(event) => onChange({ happened_on: event.target.value })}
      />
      <ChipGroup
        name="category"
        label="Kategori"
        type="radio"
        options={MEMORY_CATEGORIES}
        value={[value.category]}
        onToggle={(id) => onChange({ category: id as MemoryCategory })}
      />
    </>
  );
}
