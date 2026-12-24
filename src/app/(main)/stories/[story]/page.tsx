import { ChevronRight, Lightbulb, NotebookPen } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, SectionTitle } from "@/components/ui/Card";
import { requireStories } from "@/features/stories/access";
import { getStoryProgress } from "@/features/stories/data";
import { SourceText, StoryCredits } from "@/features/stories/SourceText";
import { STORY_CATEGORIES, getStories } from "@/features/stories/stories";
import { StoryReader } from "@/features/stories/StoryReader";
import { StoryScene } from "@/features/stories/StoryScene";

export const metadata: Metadata = { title: "Kisah teladan" };

export default async function StoryPage({ params }: PageProps<"/stories/[story]">) {
  const { profile } = await requireStories();
  const { story: id } = await params;
  // Kisah untuk usia lain diperlakukan seperti tidak ada.
  const stories = getStories(profile.age_group);
  const index = stories.findIndex(([storyId]) => storyId === id);
  if (index < 0) notFound();

  const [, { title, category, scene, minutes, parts, lesson, question }] = stories[index];
  const [nextId, next] = stories[(index + 1) % stories.length];
  const saved = (await getStoryProgress()).get(id);

  return (
    <article className="mx-auto max-w-reading">
      <div className="reading-hide">
        <PageHeader
          title={title}
          subtitle={STORY_CATEGORIES[category].label}
          back={{ href: "/stories", label: "Kisah teladan" }}
        />
      </div>
      <StoryReader
        key={id}
        storyId={id}
        title={title}
        minutes={minutes}
        isRead={Boolean(saved?.read_at)}
        isBookmarked={Boolean(saved?.bookmarked_at)}
      >
        <StoryScene scene={scene} className="mt-5 h-48 rounded-hero sm:h-64" />
        <div className="mt-6 space-y-8">
          {parts.map(({ text, source }) => (
            <section key={text}>
              <p className="text-[1.125rem] leading-[1.75] whitespace-pre-line">{text}</p>
              <SourceText source={source} />
            </section>
          ))}
        </div>

        <Card aria-labelledby="hikmah" className="mt-8">
          <SectionTitle id="hikmah" className="flex items-center gap-2.5">
            <Lightbulb aria-hidden size={23} strokeWidth={1.6} className="shrink-0 text-link" />
            Hikmah
          </SectionTitle>
          <p className="mt-3 leading-relaxed">{lesson}</p>
        </Card>
        <Card aria-labelledby="refleksi" className="mt-4">
          <SectionTitle id="refleksi">Untuk direnungkan</SectionTitle>
          <p className="mt-3 leading-relaxed">{question}</p>
          <Link
            href="/journal/new"
            className="mt-2 inline-flex min-h-11 items-center gap-2 font-semibold text-link underline-offset-4 hover:underline"
          >
            <NotebookPen aria-hidden size={19} />
            Tulis di jurnal pribadi
          </Link>
        </Card>
      </StoryReader>

      <Link
        href={`/stories/${nextId}`}
        className="card-link reading-hide mt-4 flex items-center gap-4 rounded-card border border-line bg-surface p-3 shadow-card"
      >
        <StoryScene scene={next.scene} className="h-16 w-20 shrink-0 rounded-input" />
        <span className="min-w-0 flex-1">
          <span className="block text-sm text-muted">Kisah berikutnya</span>
          <span className="block leading-snug font-semibold wrap-anywhere">{next.title}</span>
        </span>
        <ChevronRight aria-hidden size={21} className="nudge shrink-0 text-link" />
      </Link>
      <div className="mt-6">
        <StoryCredits />
      </div>
    </article>
  );
}
