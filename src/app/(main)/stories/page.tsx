import { Bookmark, BookOpenCheck, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { SectionTitle } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { isOption } from "@/features/profile/options";
import { requireStories } from "@/features/stories/access";
import { getStoryProgress } from "@/features/stories/data";
import { StoryCredits } from "@/features/stories/SourceText";
import { STORIES, STORY_CATEGORIES, getFeaturedStory, getStories } from "@/features/stories/stories";
import { StoryScene } from "@/features/stories/StoryScene";

export const metadata: Metadata = { title: "Kisah teladan" };

/** Pilihan dari riwayat pengguna sendiri, di samping kategori kisahnya. */
const PERSONAL_FILTERS = { disimpan: { label: "Disimpan" }, "sudah-dibaca": { label: "Sudah dibaca" } } as const;
const FILTERS = { ...STORY_CATEGORIES, ...PERSONAL_FILTERS };

export default async function StoriesPage({ searchParams }: PageProps<"/stories">) {
  const { profile, preferences } = await requireStories();
  const { pilih } = await searchParams;
  const filter = typeof pilih === "string" && isOption(FILTERS, pilih) ? pilih : undefined;

  const progress = await getStoryProgress();
  const isRead = (id: string) => Boolean(progress.get(id)?.read_at);
  const isBookmarked = (id: string) => Boolean(progress.get(id)?.bookmarked_at);

  const all = getStories(profile.age_group);
  const stories = all.filter(([id, { category }]) => {
    if (!filter) return true;
    if (filter === "disimpan") return isBookmarked(id);
    if (filter === "sudah-dibaca") return isRead(id);
    return category === filter;
  });
  const readIds = new Set(all.map(([id]) => id).filter(isRead));
  const featuredId = getFeaturedStory(profile.age_group, preferences.family_context, readIds);
  const featured = STORIES[featuredId];

  return (
    <>
      <PageHeader
        title="Kisah teladan"
        subtitle="Dari Al-Qur’an dan hadis, lengkap dengan sumbernya."
        back={{ href: "/worship", label: "Ibadah" }}
      />
      <div className="space-y-7">
        {!filter && (
          <Link
            href={`/stories/${featuredId}`}
            className="card-link grid overflow-hidden rounded-hero border border-line bg-surface shadow-card md:grid-cols-2"
          >
            <StoryScene scene={featured.scene} className="h-44 md:h-full md:min-h-60" />
            <span className="flex flex-col justify-center p-5 md:p-7">
              <span className="font-semibold text-link">{isRead(featuredId) ? "Baca lagi" : "Kisah untukmu"}</span>
              <span className="mt-1 font-heading text-[1.5rem] leading-tight font-semibold wrap-anywhere">
                {featured.title}
              </span>
              <span className="mt-2 text-muted">{featured.summary}</span>
              <span className="mt-4 inline-flex items-center gap-1 font-heading font-semibold text-link">
                Baca kisah
                <ChevronRight aria-hidden size={19} className="nudge" />
              </span>
            </span>
          </Link>
        )}

        <nav aria-label="Pilih kisah">
          <ul className="flex flex-wrap gap-2">
            {[["", { label: "Semua" }] as const, ...Object.entries(FILTERS)].map(([key, { label }]) => {
              const isActive = key === (filter ?? "");
              return (
                <li key={key}>
                  <Link
                    href={key ? `/stories?pilih=${key}` : "/stories"}
                    scroll={false}
                    aria-current={isActive ? "page" : undefined}
                    className={`inline-flex min-h-11 items-center rounded-button border px-3.5 text-[0.9375rem] font-semibold transition-colors ${
                      isActive ? "border-action bg-primary-soft" : "border-line bg-surface hover:border-input-line"
                    }`}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <section aria-labelledby="daftar-kisah">
          <SectionTitle id="daftar-kisah" className="mb-4">
            {filter ? FILTERS[filter].label : "Semua kisah"}
          </SectionTitle>
          {stories.length > 0 ? (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,19rem),1fr))] gap-3 md:gap-4">
              {stories.map(([id, { title, summary, scene, minutes }]) => (
                <li key={id} className="min-w-0">
                  <Link
                    href={`/stories/${id}`}
                    className="card-link flex h-full gap-4 rounded-card border border-line bg-surface p-3 shadow-card"
                  >
                    <StoryScene scene={scene} className="w-22 shrink-0 self-stretch rounded-input max-[359px]:w-16" />
                    <span className="flex min-w-0 flex-1 flex-col py-1">
                      <span className="leading-snug font-semibold wrap-anywhere">{title}</span>
                      <span className="mt-1 text-[0.9375rem] leading-snug text-muted">{summary}</span>
                      <span className="mt-auto flex flex-wrap items-center gap-x-3 pt-2 text-sm text-muted">
                        {isRead(id) ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-link">
                            <BookOpenCheck aria-hidden size={16} />
                            Sudah dibaca
                          </span>
                        ) : (
                          <span>{minutes} menit</span>
                        )}
                        {isBookmarked(id) && (
                          <span className="inline-flex items-center gap-1 font-semibold text-link">
                            <Bookmark aria-hidden size={16} className="fill-current" />
                            Disimpan
                          </span>
                        )}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              scene="bookmark"
              title={filter === "disimpan" ? "Belum ada kisah yang disimpan" : "Belum ada kisah yang sudah dibaca"}
              description={
                filter === "disimpan"
                  ? "Tekan ikon penanda saat membaca untuk menyimpannya di sini."
                  : "Tandai kisah setelah selesai membacanya."
              }
              action={{ href: "/stories", label: "Lihat semua kisah" }}
            />
          )}
        </section>

        <div className="max-w-reading space-y-3">
          <p className="text-sm leading-relaxed text-muted">
            Kisah ulama belum tersedia. Kami masih mencari sumber yang jelas dan boleh dipakai.
          </p>
          <StoryCredits />
        </div>
      </div>
    </>
  );
}
