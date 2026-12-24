"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type SubmitEvent } from "react";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { tryAction } from "@/lib/tryAction";
import { updateMemory } from "./actions";
import { validateDetails, type DetailErrors, type Memory, type MemoryDetails } from "./config";
import { MemoryFields } from "./MemoryFields";

export function EditMemoryForm({ memory, today }: { memory: Memory; today: string }) {
  const router = useRouter();
  const [details, setDetails] = useState<MemoryDetails>({
    category: memory.category,
    title: memory.title,
    body: memory.body,
    happened_on: memory.happened_on,
  });
  const [errors, setErrors] = useState<DetailErrors>({});
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validateDetails(details, memory.kind, today);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    startTransition(async () => {
      const result = await tryAction(() => updateMemory(memory.id, details));
      setErrors(result.fieldErrors ?? {});
      setError(result.error);
      if (!result.error && !result.fieldErrors) router.push(`/family/memories/${memory.id}`);
    });
  }

  return (
    <form onSubmit={save} noValidate className="space-y-5">
      {error && <FormAlert tone="error">{error}</FormAlert>}
      <MemoryFields
        kind={memory.kind}
        value={details}
        errors={errors}
        today={today}
        onChange={(change) => setDetails((current) => ({ ...current, ...change }))}
      />
      <Button type="submit" isLoading={isPending} loadingText="Menyimpan...">
        Simpan perubahan
      </Button>
    </form>
  );
}
