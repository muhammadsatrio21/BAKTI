"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { ExportActions } from "@/components/ui/ExportActions";
import { FormAlert } from "@/components/ui/FormAlert";
import { tryAction } from "@/lib/tryAction";
import { finishLetter } from "./actions";

type LetterActionsProps = { id: string; title: string; text: string; isDraft: boolean };

export function LetterActions({ id, title, text, isDraft }: LetterActionsProps) {
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-4">
      {isDraft && (
        <Button
          isLoading={isPending}
          onClick={() => startTransition(async () => setError((await tryAction(() => finishLetter(id))).error))}
        >
          Simpan sebagai surat selesai
        </Button>
      )}
      {error && <FormAlert tone="error">{error}</FormAlert>}
      <ExportActions title={title} text={text} downloadHref={`/api/letters/export?id=${id}`} />
    </div>
  );
}
