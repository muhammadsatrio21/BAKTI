import { CalendarDays, ChevronRight, CircleCheck } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, SectionTitle } from "@/components/ui/Card";
import { LinkButton } from "@/components/ui/LinkButton";
import { getEnrollments } from "@/features/orders/data";
import { AdultsOnlyNotice, SimulationNotice } from "@/features/orders/SimulationNotice";
import { StatusBadge } from "@/features/orders/StatusBadge";
import { requireAccount } from "@/features/profile/account";
import { isGrownUp } from "@/features/profile/options";
import { formatRupiah, formatSchedule, PROGRAM_PATHS } from "@/features/programs/config";
import { getProgram } from "@/features/programs/data";
import { PosterViewer } from "@/features/programs/PosterViewer";
import { ProductImage } from "@/features/programs/ProductImage";

export const metadata: Metadata = { title: "Detail kelas" };

export default async function ClassPage({ params }: PageProps<"/family/classes/[program]">) {
  const { profile, preferences } = await requireAccount();
  const [program, enrollments] = await Promise.all([getProgram("class", (await params).program), getEnrollments()]);
  if (!program) notFound();
  const enrollment = enrollments.get(program.id);

  return (
    <>
      <PageHeader
        title={program.title}
        subtitle={program.summary}
        back={{ href: PROGRAM_PATHS.class, label: "Kelas" }}
      />
      <div className="page-split lg:items-start">
        <div className="space-y-7">
          <p className="text-[1.0625rem] leading-relaxed">{program.description}</p>

          <section aria-labelledby="materi">
            <SectionTitle id="materi" className="mb-4">
              Yang akan dipelajari
            </SectionTitle>
            <ol className="stagger space-y-4">
              {program.sessions.map((session) => (
                <li key={session.position}>
                  <Card>
                    <h3 className="font-heading text-lg font-semibold">Sesi {session.position}</h3>
                    <p className="mt-1 flex items-center gap-2 text-[0.9375rem] text-muted">
                      <CalendarDays aria-hidden size={18} strokeWidth={1.7} className="shrink-0 text-link" />
                      {formatSchedule(session.starts_at, preferences.timezone)}, lewat Zoom
                    </p>
                    <ul className="mt-3 space-y-2">
                      {session.topics.map((topic) => (
                        <li key={topic} className="flex items-start gap-2.5">
                          <CircleCheck aria-hidden size={19} strokeWidth={1.7} className="mt-1 shrink-0 text-link" />
                          {topic}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-4 border-t border-line pt-3">
                      <p className="font-semibold">{session.speaker}</p>
                      <p className="text-[0.9375rem] text-muted">{session.speaker_role}</p>
                    </div>
                  </Card>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="poster">
            <SectionTitle id="poster" className="mb-4">
              Poster
            </SectionTitle>
            <PosterViewer posters={program.posters} layout="gallery" />
          </section>
        </div>

        <Card aria-labelledby="paket" className="space-y-4 lg:sticky lg:top-24">
          <h2 id="paket" className="font-heading text-lg font-semibold">
            Paket buku dan kelas
          </h2>
          <ul className="divide-y divide-line">
            {program.options.map((option) => (
              <li key={option.id} className="flex gap-3.5 py-3.5 first:pt-0">
                <ProductImage src={option.image} className="size-18" />
                <div className="min-w-0">
                  <p className="leading-snug font-semibold">{option.title}</p>
                  <p className="text-[0.9375rem] leading-snug text-muted">{option.description}</p>
                  <p className="mt-1 font-bold tabular-nums">
                    {formatRupiah(option.price)} <span className="font-normal text-muted">/ {option.unit}</span>
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <p className="text-[0.9375rem] text-muted">
            Isi paket: Tahfizhul Qur’an dan Muda Kaya Itu Nyunnah. Cara menerima buku diinformasikan penyelenggara,{" "}
            {program.organizer.name}.
          </p>
          {enrollment ? (
            <div className="space-y-3">
              <StatusBadge status={enrollment.status} />
              <LinkButton href={`/family/payments/${enrollment.id}`} className="w-full">
                Lihat pendaftaran
              </LinkButton>
            </div>
          ) : isGrownUp(profile.age_group) ? (
            <div className="space-y-3">
              {!program.accepts_payments && <SimulationNotice />}
              <LinkButton href={`${PROGRAM_PATHS.class}/${program.id}/daftar`} className="w-full">
                Daftar kelas
                <ChevronRight aria-hidden size={20} />
              </LinkButton>
            </div>
          ) : (
            <AdultsOnlyNotice kind="class" />
          )}
        </Card>
      </div>
    </>
  );
}
