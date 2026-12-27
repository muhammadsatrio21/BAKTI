import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, SectionTitle } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { AdultsOnlyNotice, SimulationNotice } from "@/features/orders/SimulationNotice";
import { requireAccount } from "@/features/profile/account";
import { isGrownUp } from "@/features/profile/options";
import { PROGRAM_PATHS, type DistributionReport } from "@/features/programs/config";
import { getDistributionReports, getProgram } from "@/features/programs/data";
import { OptionList } from "@/features/programs/OptionList";
import { PosterViewer } from "@/features/programs/PosterViewer";
import { formatDay } from "@/lib/dates";

export const metadata: Metadata = { title: "Detail program sedekah" };

export default async function CharityProgramPage({ params }: PageProps<"/family/charity/[program]">) {
  const { profile } = await requireAccount();
  const program = await getProgram("charity", (await params).program);
  if (!program) notFound();
  const reports = await getDistributionReports(program.id);

  return (
    <>
      <PageHeader title={program.title} subtitle={program.summary} back={{ href: PROGRAM_PATHS.charity, label: "Sedekah" }} />
      <div className="grid gap-7 lg:grid-cols-2 lg:items-start">
        <div className="space-y-5">
          <div className="rounded-hero bg-primary-soft p-3 pb-1 sm:p-5 sm:pb-3">
            <PosterViewer posters={program.posters} layout="feature" isPriority />
          </div>
          <p className="text-[1.0625rem] leading-relaxed">{program.description}</p>
          <p>
            <span className="text-muted">Penyelenggara: </span>
            <strong>{program.organizer.name}</strong>
          </p>
        </div>
        <div className="space-y-5">
          <SectionTitle>Pilihan sedekah</SectionTitle>
          {!isGrownUp(profile.age_group) ? (
            <AdultsOnlyNotice kind="charity" />
          ) : (
            !program.accepts_payments && <SimulationNotice />
          )}
          <OptionList program={program} />
        </div>
      </div>

      <section id="laporan" aria-labelledby="judul-laporan" className="mt-8 scroll-mt-6">
        <SectionTitle id="judul-laporan" className="mb-4">
          Laporan penyaluran
        </SectionTitle>
        {reports.length === 0 ? (
          <EmptyState
            scene="letter"
            title="Belum ada laporan"
            description="Laporan tampil di sini setelah penyelenggara menyalurkan sedekah dan mengirim datanya."
          />
        ) : (
          <ul className="stagger grid gap-4 lg:grid-cols-2">
            {reports.map((report) => (
              <li key={report.id}>
                <ReportCard report={report} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function ReportCard({ report }: { report: DistributionReport }) {
  const items = [
    { label: "mushaf", count: report.mushaf_count },
    { label: "buku", count: report.book_count },
    { label: "paket", count: report.package_count },
  ].filter(({ count }) => count > 0);
  return (
    <Card className="h-full">
      <p className="text-[0.9375rem] text-muted">{formatDay(report.distributed_on)}</p>
      <h3 className="font-heading text-lg leading-snug font-semibold">{report.recipient}</h3>
      <ul className="mt-2 flex flex-wrap gap-2">
        {items.map(({ label, count }) => (
          <li key={label} className="rounded-input bg-primary-soft px-3 py-1 tabular-nums">
            <strong>{count.toLocaleString("id-ID")}</strong> {label}
          </li>
        ))}
      </ul>
      {report.note && <p className="mt-3">{report.note}</p>}
    </Card>
  );
}
