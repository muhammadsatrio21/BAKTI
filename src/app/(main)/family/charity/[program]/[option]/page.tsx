import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { CheckoutPage } from "@/features/orders/CheckoutPage";
import { requireAccount } from "@/features/profile/account";
import { PROGRAM_PATHS } from "@/features/programs/config";
import { getProgram } from "@/features/programs/data";

export const metadata: Metadata = { title: "Sedekah" };

export default async function GivePage({ params, searchParams }: PageProps<"/family/charity/[program]/[option]">) {
  await requireAccount();
  const { program: programId, option: optionId } = await params;
  const program = await getProgram("charity", programId);
  const option = program?.options.find(({ id }) => id === optionId);
  if (!program || !option) notFound();

  return (
    <>
      <PageHeader
        title="Sedekah"
        subtitle={program.organizer.name}
        back={{ href: `${PROGRAM_PATHS.charity}/${program.id}`, label: "Pilihan sedekah" }}
        isNarrow
      />
      <CheckoutPage program={program} options={[option]} params={await searchParams} />
    </>
  );
}
