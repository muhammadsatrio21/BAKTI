"use client";

import { MessageSquareText } from "lucide-react";
import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { Card } from "@/components/ui/Card";
import { ConfirmAction } from "@/components/ui/ConfirmAction";
import { FormAlert } from "@/components/ui/FormAlert";
import { Switch } from "@/components/ui/Switch";
import { tryAction } from "@/lib/tryAction";
import { deleteAllConversations, deleteConversation, setSaveHistory } from "./actions";
import type { Conversation } from "./data";

type HistoryPanelProps = {
  /** Tidak ada jika AI belum bisa dipakai. Riwayat lama tetap bisa dihapus. */
  isSaving?: boolean;
  conversations: Conversation[];
  currentId?: string;
};

export function HistoryPanel({ isSaving, conversations, currentId }: HistoryPanelProps) {
  const [current, setCurrent] = useOptimistic(isSaving ?? false);
  const [error, setError] = useState<string>();
  const [, startTransition] = useTransition();

  const toggle = () =>
    startTransition(async () => {
      setCurrent(!current);
      setError((await tryAction(() => setSaveHistory(!current))).error);
    });

  return (
    <Card aria-labelledby="privasi">
      <h2 id="privasi" className="font-heading text-lg font-semibold">
        Privasi dan riwayat
      </h2>
      {isSaving !== undefined && (
        <div className="mt-1 flex items-center gap-3">
          <p className="min-w-0 flex-1 text-[0.9375rem]">
            {current
              ? "Percakapan berikutnya disimpan. Hanya kamu yang bisa membukanya."
              : "Percakapan hilang saat halaman ini ditutup."}
          </p>
          <Switch label="Simpan percakapan" checked={current} onClick={toggle} />
        </div>
      )}
      {error && <FormAlert tone="error">{error}</FormAlert>}
      {conversations.length > 0 && (
        <>
          <ul className="mt-3 grid gap-1 border-t border-line pt-3 sm:grid-cols-2 lg:grid-cols-3">
            {conversations.map(({ id, title }) => (
              <li key={id} className="min-w-0">
                <Link
                  href={`/sahabat-ai?percakapan=${id}`}
                  aria-current={id === currentId ? "page" : undefined}
                  className="flex min-h-12 items-center gap-3 rounded-input px-3 py-2 hover:bg-surface-2 aria-[current]:bg-primary-soft"
                >
                  <MessageSquareText aria-hidden size={19} className="shrink-0 text-link" />
                  <span className="line-clamp-2 min-w-0 leading-snug break-words">{title}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex flex-wrap gap-x-6 border-t border-line pt-2">
            {currentId && (
              <ConfirmAction
                key={currentId}
                label="Hapus percakapan ini"
                question="Percakapan yang sedang dibuka akan dihapus permanen."
                confirmLabel="Hapus"
                action={deleteConversation.bind(null, currentId)}
              />
            )}
            <ConfirmAction
              label="Hapus semua percakapan"
              question={`Semua ${conversations.length} percakapan tersimpan akan dihapus permanen.`}
              confirmLabel="Hapus semua"
              action={deleteAllConversations}
            />
          </div>
        </>
      )}
    </Card>
  );
}
