import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { ConfirmAction } from "@/components/ui/ConfirmAction";
import { deleteLetter } from "@/features/letters/actions";
import { buildTemplate, RECIPIENTS, TEMPLATES } from "@/features/letters/config";
import { fromParagraphs } from "@/features/letters/content";
import { getLetter } from "@/features/letters/data";
import { LetterEditor } from "@/features/letters/LetterEditor";
import { LettersLayout } from "@/features/letters/LettersLayout";
import { requireAccount } from "@/features/profile/account";
import { isOption } from "@/features/profile/options";
import { isUuid } from "@/lib/ids";

export const metadata: Metadata = { title: "Surat" };

/** Surat baru memakai alamat yang sama. Selama belum tersimpan, isinya diambil dari template pada alamat. */
export default async function LetterPage({ params, searchParams }: PageProps<"/family/letters/[id]">) {
  const { profile, preferences } = await requireAccount();
  const { id } = await params;
  const { untuk, template } = await searchParams;
  if (!isUuid(id)) notFound();

  const letter = await getLetter(id);
  const isNew =
    !letter &&
    typeof untuk === "string" &&
    isOption(RECIPIENTS, untuk) &&
    typeof template === "string" &&
    isOption(TEMPLATES, template);
  if (!letter && !isNew) notFound();

  const status = letter?.status ?? "draft";
  const draft = isNew
    ? buildTemplate(template, untuk, {
        isIslamic: preferences.content === "islamic",
        isChild: profile.age_group === "under_13",
      })
    : null;

  return (
    <LettersLayout status={status} selectedId={id} mobile="pane">
      <Card>
        <LetterEditor
          key={id}
          id={id}
          status={status}
          initial={
            letter
              ? { recipient: letter.recipient, title: letter.title, content: letter.content }
              : {
                  recipient: isNew ? untuk : "ibu",
                  title: draft?.title ?? "",
                  content: fromParagraphs(draft?.paragraphs ?? []),
                }
          }
        />
        {letter && (
          <div className="mt-4 border-t border-line pt-2">
            <ConfirmAction
              label="Hapus surat"
              question="Surat ini akan dihapus permanen."
              confirmLabel="Hapus"
              action={deleteLetter.bind(null, id)}
            />
          </div>
        )}
      </Card>
    </LettersLayout>
  );
}
