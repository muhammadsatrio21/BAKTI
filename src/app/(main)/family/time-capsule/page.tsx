import { Download, Plus } from "lucide-react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { LinkButton } from "@/components/ui/LinkButton";
import { CapsuleHero } from "@/features/capsules/CapsuleHero";
import { CapsuleList } from "@/features/capsules/CapsuleList";
import { getCapsules } from "@/features/capsules/data";
import { NewCapsuleCard } from "@/features/capsules/NewCapsuleCard";
import { requireAccount } from "@/features/profile/account";
import { getToday } from "@/lib/dates";

export const metadata: Metadata = { title: "Kapsul Waktu" };

export default async function TimeCapsulePage() {
  const { preferences } = await requireAccount();
  const capsules = await getCapsules();

  return (
    <>
      <PageHeader
        title="Kapsul Waktu"
        subtitle="Simpan pesan hari ini untuk hari yang istimewa."
        back={{ href: "/family", label: "Keluarga" }}
      />
      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <div className="space-y-6">
          <CapsuleHero />
          {capsules.length > 0 && (
            <LinkButton href="/family/time-capsule/new" className="w-full lg:hidden">
              <Plus aria-hidden size={21} />
              Buat kapsul waktu
            </LinkButton>
          )}
          <CapsuleList capsules={capsules} today={getToday(preferences.timezone)} />
          {capsules.length > 0 && (
            <a
              href="/api/capsules/export"
              download
              className="inline-flex min-h-11 items-center gap-2 rounded-md font-semibold text-link underline-offset-4 hover:underline"
            >
              <Download aria-hidden size={19} /> Unduh semua kapsul
            </a>
          )}
        </div>
        <div className="hidden lg:block">
          <NewCapsuleCard />
        </div>
      </div>
    </>
  );
}
