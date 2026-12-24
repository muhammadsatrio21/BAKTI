import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { getLessonProgress } from "@/features/academy/data";
import { LessonReader } from "@/features/academy/LessonReader";
import { CATEGORIES, LESSONS } from "@/features/academy/lessons";
import { VerseCard, VerseCredits } from "@/features/doa/VerseCard";
import { requireAccount } from "@/features/profile/account";

export const metadata: Metadata = { title: "Pelajaran" };

export default async function LessonPage({ params }: PageProps<"/academy/[lesson]">) {
  const { preferences } = await requireAccount();
  const { lesson: id } = await params;
  if (!Object.hasOwn(LESSONS, id)) notFound();

  const { title, category, steps, source } = LESSONS[id];
  const saved = (await getLessonProgress()).find(({ lesson_id }) => lesson_id === id);
  // Pelajaran yang sudah selesai dibuka lagi dari awal.
  const initialStep = saved && !saved.completed_at ? Math.min(saved.step, steps.length) : 1;
  const isIslamic = preferences.content === "islamic";

  return (
    <>
      <PageHeader
        isNarrow
        title={title}
        subtitle={CATEGORIES[category].label}
        back={{ href: "/academy", label: "Bhakti Academy" }}
      />
      <div className="mx-auto max-w-reading space-y-6">
        <LessonReader
          lessonId={id}
          initialStep={initialStep}
          steps={steps.map((step) => ({
            title: step.title,
            content: (
              <>
                <p>{step.body}</p>
                {step.points && (
                  <ul className="list-disc space-y-1.5 pl-5 marker:text-link">
                    {step.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                )}
                {isIslamic && step.verse && (
                  <>
                    <VerseCard verse={step.verse} />
                    <VerseCredits />
                  </>
                )}
              </>
            ),
          }))}
        />
        {source && (
          <p className="text-sm leading-relaxed text-muted">
            Ditulis ulang secara ringkas dengan rujukan{" "}
            <a
              href={source.href}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-link underline underline-offset-2"
            >
              {source.label}
            </a>{" "}
            (bahasa Inggris). Bukan pengganti saran tenaga kesehatan.
          </p>
        )}
      </div>
    </>
  );
}
