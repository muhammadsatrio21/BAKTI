"use client";

import { useOptimistic, useState, useTransition } from "react";
import { FormAlert } from "@/components/ui/FormAlert";
import { Switch } from "@/components/ui/Switch";
import { tryAction } from "@/lib/tryAction";
import { setChildPermission } from "./actions";

const TEXT = {
  media: {
    title: "Foto dan suara di Ruang Kenangan",
    body: (name: string) => `Hanya ${name} yang bisa membukanya. Kamu tidak melihat isinya.`,
    label: (name: string) => `Izinkan ${name} menyimpan foto dan suara`,
  },
  ai: {
    title: "Bertanya kepada Sahabat Bhakti AI",
    body: (name: string) =>
      `Pertanyaan ${name} dikirim ke layanan AI Claude milik Anthropic, tanpa nama dan email. Kamu tidak melihat isinya.`,
    label: (name: string) => `Izinkan ${name} bertanya kepada AI`,
  },
};

type ChildPermissionProps = { childId: string; name: string; permission: keyof typeof TEXT; isAllowed: boolean };

/** Izin tambahan dari wali. Bawaannya tertutup, dan database menjaga aturan yang sama. */
export function ChildPermission({ childId, name, permission, isAllowed }: ChildPermissionProps) {
  const { title, body, label } = TEXT[permission];
  const [current, setCurrent] = useOptimistic(isAllowed);
  const [error, setError] = useState<string>();
  const [, startTransition] = useTransition();

  const toggle = () =>
    startTransition(async () => {
      setCurrent(!current);
      setError((await tryAction(() => setChildPermission(childId, permission, !current))).error);
    });

  return (
    <div className="mt-3 border-t border-line pt-2">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{title}</p>
          <p className="text-[0.9375rem] text-muted">{body(name)}</p>
        </div>
        <Switch label={label(name)} checked={current} onClick={toggle} />
      </div>
      {error && <FormAlert tone="error">{error}</FormAlert>}
    </div>
  );
}
