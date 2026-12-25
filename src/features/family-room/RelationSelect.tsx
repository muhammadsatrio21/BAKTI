"use client";

import { useOptimistic, useState, useTransition } from "react";
import { SelectInput } from "@/components/ui/SelectInput";
import { tryAction } from "@/lib/tryAction";
import { setRelation } from "./actions";
import type { Relation } from "./config";
import { RELATION_OPTIONS } from "./StartForms";

/** Pilihan langsung tersimpan saat diganti. */
export function RelationSelect({ current }: { current: Relation }) {
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();
  const [value, setValue] = useOptimistic<string>(current);

  return (
    <SelectInput
      name="my_relation"
      label="Kamu sebagai"
      options={RELATION_OPTIONS}
      value={value}
      error={error}
      disabled={isPending}
      onChange={({ target }) =>
        startTransition(async () => {
          setValue(target.value);
          setError((await tryAction(() => setRelation(target.value))).error);
        })
      }
    />
  );
}
