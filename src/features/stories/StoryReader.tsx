"use client";

import { Bookmark, CircleCheck, Maximize2, Minimize2 } from "lucide-react";
import { useState, useTransition, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { ToolButton } from "@/components/ui/ToolButton";
import { useFocusMode } from "@/lib/useFocusMode";
import { setStoryMark } from "./actions";

type StoryReaderProps = {
  storyId: string;
  title: string;
  minutes: number;
  isRead: boolean;
  isBookmarked: boolean;
  children: ReactNode;
};

const OFFLINE = "Belum bisa menyimpan. Periksa koneksi internetmu, lalu coba lagi.";

/** Bilah alat di atas kisah dan tombol selesai di bawahnya. Isi kisahnya digambar di server. */
export function StoryReader({ storyId, title, minutes, children, ...saved }: StoryReaderProps) {
  const [isFocused, setIsFocused] = useFocusMode();
  const [isRead, setIsRead] = useState(saved.isRead);
  const [isBookmarked, setIsBookmarked] = useState(saved.isBookmarked);
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  function save(mark: "read_at" | "bookmarked_at", isOn: boolean, apply: (isOn: boolean) => void) {
    apply(isOn);
    startTransition(async () => {
      const result = await setStoryMark(storyId, mark, isOn).catch(() => ({ error: OFFLINE }));
      setError(result.error);
      if (result.error) apply(!isOn);
    });
  }

  return (
    <div>
      <div className="sticky top-0 z-10 -mx-(--gutter) border-b border-line bg-bg px-(--gutter) pt-[env(safe-area-inset-top)] md:mx-0 md:px-0">
        <div className="flex min-h-14 items-center gap-1">
          <p className="min-w-0 flex-1 leading-tight">
            <span className="block truncate font-heading font-semibold">{title}</span>
            <span className="text-sm text-muted">Sekitar {minutes} menit</span>
          </p>
          <ToolButton
            label="Simpan kisah"
            isPressed={isBookmarked}
            disabled={isPending}
            onClick={() => save("bookmarked_at", !isBookmarked, setIsBookmarked)}
          >
            <Bookmark aria-hidden size={22} strokeWidth={1.7} className={isBookmarked ? "fill-current" : ""} />
          </ToolButton>
          <ToolButton label="Mode fokus" isPressed={isFocused} onClick={() => setIsFocused(!isFocused)}>
            {isFocused ? (
              <Minimize2 aria-hidden size={21} strokeWidth={1.7} />
            ) : (
              <Maximize2 aria-hidden size={21} strokeWidth={1.7} />
            )}
          </ToolButton>
        </div>
        {error && (
          <div className="pb-3">
            <FormAlert tone="error">{error}</FormAlert>
          </div>
        )}
      </div>

      {children}

      {isRead ? (
        <p className="mt-6 flex min-h-13.5 flex-wrap items-center justify-center gap-x-3 rounded-button bg-primary-soft px-4 text-center">
          <span className="inline-flex items-center gap-2 font-semibold">
            <CircleCheck aria-hidden size={20} className="shrink-0 text-link" />
            Sudah dibaca
          </span>
          <button
            type="button"
            disabled={isPending}
            onClick={() => save("read_at", false, setIsRead)}
            className="min-h-11 rounded-md px-1 font-semibold text-link underline underline-offset-4"
          >
            Batalkan
          </button>
        </p>
      ) : (
        <Button disabled={isPending} onClick={() => save("read_at", true, setIsRead)} className="mt-6">
          <CircleCheck aria-hidden size={20} />
          Tandai sudah dibaca
        </Button>
      )}
    </div>
  );
}
