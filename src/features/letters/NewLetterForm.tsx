"use client";

import { useState } from "react";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { ChipGroup } from "@/components/ui/ChipGroup";
import { startLetter } from "./actions";
import { RECIPIENTS, TEMPLATES, type Recipient, type TemplateId } from "./config";

type NewLetterFormProps = { defaultRecipient: Recipient; templateIds: TemplateId[] };

export function NewLetterForm({ defaultRecipient, templateIds }: NewLetterFormProps) {
  const [recipient, setRecipient] = useState<string>(defaultRecipient);
  const [template, setTemplate] = useState<string>(templateIds[0]);
  return (
    <form action={startLetter} className="space-y-6">
      <ChipGroup
        name="recipient"
        label="Untuk siapa?"
        type="radio"
        options={RECIPIENTS}
        value={[recipient]}
        onToggle={setRecipient}
      />
      <ChipGroup
        name="template"
        label="Mau mulai dari mana?"
        type="radio"
        options={Object.fromEntries(templateIds.map((id) => [id, { label: TEMPLATES[id].label }]))}
        value={[template]}
        onToggle={setTemplate}
      />
      <SubmitButton>Mulai menulis</SubmitButton>
    </form>
  );
}
