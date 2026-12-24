import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { TOPICS } from "@/features/doa/topics";
import { VerseCard, VerseCredits } from "@/features/doa/VerseCard";
import { requireAccount } from "@/features/profile/account";
import { isOption } from "@/features/profile/options";

export const metadata: Metadata = { title: "Doa" };

export default async function DoaTopicPage({ params }: PageProps<"/doa/[topic]">) {
  const { preferences } = await requireAccount();
  const { topic } = await params;
  if (!isOption(TOPICS, topic)) notFound();
  // Pilihan konten Universal tidak menampilkan materi agama.
  if (preferences.content !== "islamic") redirect("/doa");

  const { title, intro, verses } = TOPICS[topic];
  return (
    <>
      <PageHeader title={title} subtitle={intro} back={{ href: "/doa", label: "Doa & Pengingat" }} />
      <div className="max-w-2xl space-y-4">
        {verses.map((verse) => (
          <VerseCard key={verse} verse={verse} />
        ))}
        <VerseCredits />
      </div>
    </>
  );
}
