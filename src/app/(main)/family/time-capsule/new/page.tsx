import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { NewCapsuleCard } from "@/features/capsules/NewCapsuleCard";
import { requireAccount } from "@/features/profile/account";

export const metadata: Metadata = { title: "Buat kapsul waktu" };

export default async function NewCapsulePage() {
  await requireAccount();
  return (
    <>
      <PageHeader title="Kapsul baru" isNarrow back={{ href: "/family/time-capsule", label: "Kapsul Waktu" }} />
      <div className="mx-auto max-w-reading">
        <NewCapsuleCard />
      </div>
    </>
  );
}
