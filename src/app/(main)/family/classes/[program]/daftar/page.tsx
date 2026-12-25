import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { CheckoutPage } from "@/features/orders/CheckoutPage";
import { getEnrollments } from "@/features/orders/data";
import { requireAccount } from "@/features/profile/account";
import { PROGRAM_PATHS } from "@/features/programs/config";
import { getProgram } from "@/features/programs/data";

export const metadata: Metadata = { title: "Daftar kelas" };

export default async function EnrollPage({ params, searchParams }: PageProps<"/family/classes/[program]/daftar">) {
  await requireAccount();
  const query = await searchParams;
  const [program, enrollments] = await Promise.all([getProgram("class", (await params).program), getEnrollments()]);
  if (!program || program.options.length === 0) notFound();
  // Satu kelas cukup didaftar sekali. Yang belum dibayar masih boleh diubah.
  const enrollment = enrollments.get(program.id);
  if (enrollment && enrollment.id !== query.pesanan) redirect(`/family/payments/${enrollment.id}`);

  return (
    <>
      <PageHeader
        title="Daftar kelas"
        subtitle={program.title}
        back={{ href: `${PROGRAM_PATHS.class}/${program.id}`, label: "Detail kelas" }}
        isNarrow
      />
      <CheckoutPage program={program} options={program.options} params={query} />
    </>
  );
}
