"use client";

import { useOptimistic, useState, useTransition } from "react";
import { FormAlert } from "@/components/ui/FormAlert";
import { Switch } from "@/components/ui/Switch";
import { setChildMedia } from "./actions";

type MediaPermissionProps = { childId: string; name: string; isAllowed: boolean };

/** Izin wali untuk menyimpan foto dan suara di akun anak di bawah 13 tahun. */
export function MediaPermission({ childId, name, isAllowed }: MediaPermissionProps) {
  const [current, setCurrent] = useOptimistic(isAllowed);
  const [error, setError] = useState<string>();
  const [, startTransition] = useTransition();

  const toggle = () =>
    startTransition(async () => {
      setCurrent(!current);
      setError((await setChildMedia(childId, !current)).error);
    });

  return (
    <div className="mt-3 border-t border-line pt-2">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-semibold">Foto dan suara di Ruang Kenangan</p>
          <p className="text-[0.9375rem] text-muted">Hanya {name} yang bisa membukanya. Kamu tidak melihat isinya.</p>
        </div>
        <Switch label={`Izinkan ${name} menyimpan foto dan suara`} checked={current} onClick={toggle} />
      </div>
      {error && <FormAlert tone="error">{error}</FormAlert>}
    </div>
  );
}
