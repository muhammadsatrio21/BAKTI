import { CalendarDays, Lock, Pencil, Tag } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { ConfirmAction } from "@/components/ui/ConfirmAction";
import { FormAlert } from "@/components/ui/FormAlert";
import { deleteMemory } from "@/features/memories/actions";
import { AudioPlayer } from "@/features/memories/AudioPlayer";
import { getMemoryTitle, MEMORY_CATEGORIES } from "@/features/memories/config";
import { getDownloadUrl, getMemory } from "@/features/memories/data";
import { FavoriteButton } from "@/features/memories/FavoriteButton";
import { PhotoViewer } from "@/features/memories/PhotoViewer";
import { ShareMemory } from "@/features/memories/ShareMemory";
import { requireAccount } from "@/features/profile/account";
import { formatDay } from "@/lib/dates";
import { isUuid } from "@/lib/ids";

export const metadata: Metadata = { title: "Kenangan" };

export default async function MemoryPage({ params, searchParams }: PageProps<"/family/memories/[id]">) {
  await requireAccount();
  const { id } = await params;
  const { tersimpan } = await searchParams;
  const memory = isUuid(id) ? await getMemory(id) : null;
  if (!memory) notFound();

  const { kind, main, body } = memory;
  const title = getMemoryTitle(memory);
  const downloadUrl = await getDownloadUrl(memory);

  return (
    <>
      <PageHeader title={title} back={{ href: "/family/memories", label: "Ruang Kenangan" }} />
      <div className="page-split lg:items-start">
        <div className="space-y-5">
          {tersimpan && <FormAlert tone="success">Kenanganmu tersimpan.</FormAlert>}
          {kind === "foto" && main && (
            <PhotoViewer url={main.url} width={main.width ?? 1} height={main.height ?? 1} title={title} />
          )}
          {kind === "suara" && main && (
            <div className="rounded-card bg-primary-soft p-4 sm:p-6">
              <AudioPlayer url={main.url} durationMs={main.duration_ms ?? 1} peaks={main.peaks ?? []} label={title} />
            </div>
          )}
          {kind !== "catatan" && !main && (
            <FormAlert tone="error">Berkasnya belum bisa dimuat. Muat ulang halaman sebentar lagi.</FormAlert>
          )}
          {body && (
            <Card>
              <p className="max-w-reading text-[1.0625rem] leading-relaxed break-words whitespace-pre-line">{body}</p>
            </Card>
          )}
        </div>

        <Card className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <ul className="space-y-2 pt-2 text-[0.9375rem]">
              <li className="flex items-center gap-2.5">
                <CalendarDays aria-hidden size={18} className="shrink-0 text-link" /> {formatDay(memory.happened_on)}
              </li>
              <li className="flex items-center gap-2.5">
                <Tag aria-hidden size={18} className="shrink-0 text-link" /> {MEMORY_CATEGORIES[memory.category].label}
              </li>
              <li className="flex items-center gap-2.5">
                <Lock aria-hidden size={18} className="shrink-0 text-link" /> Hanya kamu
              </li>
            </ul>
            <FavoriteButton id={id} title={title} isFavorite={memory.is_favorite} />
          </div>
          <div className="border-t border-line pt-3">
            <Link
              href={`/family/memories/${id}/edit`}
              className="mb-1 flex min-h-13 items-center gap-3 rounded-input px-3 font-semibold text-link transition-colors hover:bg-surface-2"
            >
              <Pencil aria-hidden size={20} /> Ubah keterangan
            </Link>
            <ShareMemory
              title={title}
              text={[title, formatDay(memory.happened_on), body].filter(Boolean).join("\n")}
              textHref={`/api/memories/export?id=${id}`}
              file={
                main && downloadUrl
                  ? {
                      url: main.url,
                      mime: main.mime,
                      downloadUrl,
                      name: `kenangan-${memory.happened_on}.${main.path.split(".").pop()}`,
                    }
                  : undefined
              }
            />
          </div>
          <div className="border-t border-line pt-2">
            <ConfirmAction
              label="Hapus kenangan"
              question={
                kind === "catatan"
                  ? "Catatan ini akan dihapus permanen."
                  : "Kenangan dan berkasnya akan dihapus permanen dari BHAKTI."
              }
              confirmLabel="Hapus"
              action={deleteMemory.bind(null, id)}
            />
          </div>
        </Card>
      </div>
    </>
  );
}
