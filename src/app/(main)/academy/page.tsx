import { ChevronRight, CircleCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { BooksSprout } from "@/components/brand/BooksSprout";
import { HeroScene } from "@/components/brand/HeroScene";
import { SCENES } from "@/components/brand/scenes";
import { PageHeader } from "@/components/layout/PageHeader";
import { SectionTitle } from "@/components/ui/Card";
import { IconTile } from "@/components/ui/IconTile";
import { LinkRow } from "@/components/ui/LinkRow";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { getLessonProgress } from "@/features/academy/data";
import { CATEGORIES, LESSONS, getLessonPercent } from "@/features/academy/lessons";
import { getRecommendedLessons } from "@/features/personalization/config";
import { requireAccount } from "@/features/profile/account";
import { isOption } from "@/features/profile/options";

export const metadata: Metadata = { title: "Bhakti Academy" };

export default async function AcademyPage({ searchParams }: PageProps<"/academy">) {
  const { profile, preferences } = await requireAccount();
  const { kategori } = await searchParams;
  const category = typeof kategori === "string" && isOption(CATEGORIES, kategori) ? kategori : undefined;

  const progress = await getLessonProgress();
  const progressById = new Map(progress.map((item) => [item.lesson_id, item]));
  const currentId = progress.find(
    ({ lesson_id, completed_at }) => !completed_at && Object.hasOwn(LESSONS, lesson_id),
  )?.lesson_id;

  const recommended = getRecommendedLessons(profile.age_group, preferences.family_context);
  // Pelajaran yang disarankan di depan, sisanya mengikuti urutan materi.
  const ordered = [...new Set([...recommended, ...Object.keys(LESSONS)])];
  const startId = currentId ?? ordered.find((id) => !progressById.get(id)?.completed_at) ?? ordered[0];
  const lessons = ordered
    .map((id) => [id, LESSONS[id]] as const)
    .filter(([, lesson]) => !category || lesson.category === category);

  return (
    <>
      <PageHeader title="Bhakti Academy" back={{ href: "/dashboard", label: "Beranda" }} />
      <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
        <div className="space-y-8">
          <HeroScene image={SCENES.companion}>
            <h2 className="font-heading text-xl leading-tight font-semibold @max-[250px]:text-base @md:text-[1.875rem]">
              {profile.age_group === "under_13" ? "Belajar menyayangi orang tua" : "Belajar mendampingi orang tua"}
            </h2>
            <Link
              href={`/academy/${startId}`}
              className="mt-5 inline-flex min-h-12 items-center gap-1.5 rounded-button bg-gold px-4 whitespace-nowrap font-heading font-semibold text-on-gold transition-transform active:scale-[0.97]"
            >
              {currentId ? "Lanjutkan" : "Mulai belajar"}
              <ChevronRight aria-hidden size={19} />
            </Link>
          </HeroScene>

          <section aria-labelledby="kategori">
            <SectionTitle id="kategori" className="mb-4">
              Kategori belajar
            </SectionTitle>
            <ul className="grid grid-cols-2 gap-3">
              {Object.entries(CATEGORIES).map(([key, { label, Icon }]) => (
                <li key={key}>
                  <IconTile href={`/academy?kategori=${key}#pelajaran`} Icon={Icon} label={label} layout="stack" />
                </li>
              ))}
            </ul>
          </section>

          {currentId && (
            <section aria-labelledby="lanjutkan">
              <SectionTitle id="lanjutkan" className="mb-4">
                Lanjutkan belajar
              </SectionTitle>
              <Link
                href={`/academy/${currentId}`}
                className="card-link flex items-center gap-4 rounded-card border border-line bg-primary-soft p-4 shadow-card"
              >
                <BooksSprout className="w-24 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block font-heading text-lg leading-snug font-semibold">
                    {LESSONS[currentId].title}
                  </span>
                  <span className="mt-3 flex items-center gap-3">
                    <ProgressBar
                      percent={getLessonPercent(LESSONS[currentId], progressById.get(currentId))}
                      label={`Kemajuan ${LESSONS[currentId].title}`}
                      className="flex-1"
                    />
                    <span className="text-[0.9375rem] tabular-nums">
                      {getLessonPercent(LESSONS[currentId], progressById.get(currentId))}%
                    </span>
                  </span>
                </span>
                <ChevronRight aria-hidden size={21} className="nudge shrink-0 text-link" />
              </Link>
            </section>
          )}
        </div>

        <section aria-labelledby="pelajaran" className="scroll-mt-6">
          <div className="mb-4 flex items-baseline justify-between gap-3">
            <SectionTitle id="pelajaran">{category ? CATEGORIES[category].label : "Semua pelajaran"}</SectionTitle>
            {category && (
              <Link
                href="/academy#pelajaran"
                className="-my-2 inline-flex min-h-11 items-center rounded-md font-semibold text-link underline-offset-4 hover:underline"
              >
                Lihat semua
              </Link>
            )}
          </div>
          <ul className="space-y-3">
            {lessons.map(([id, lesson]) => {
              const percent = getLessonPercent(lesson, progressById.get(id));
              return (
                <li key={id}>
                  <LinkRow
                    href={`/academy/${id}`}
                    Icon={percent === 100 ? CircleCheck : CATEGORIES[lesson.category].Icon}
                    label={lesson.title}
                    description={
                      percent === 100
                        ? "Selesai"
                        : percent > 0
                          ? `${percent}% selesai`
                          : `${recommended.includes(id) ? "Disarankan, sekitar" : "Sekitar"} ${lesson.minutes} menit`
                    }
                  />
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </>
  );
}
