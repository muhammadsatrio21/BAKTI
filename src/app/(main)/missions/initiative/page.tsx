import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, SectionTitle } from "@/components/ui/Card";
import { ConfirmAction } from "@/components/ui/ConfirmAction";
import { EmptyState } from "@/components/ui/EmptyState";
import { SavedToast } from "@/components/ui/Toast";
import { deleteInitiative } from "@/features/missions/actions";
import { getJourney, getMyInitiatives } from "@/features/missions/data";
import { InitiativeForm } from "@/features/missions/InitiativeForm";
import { InitiativeItem } from "@/features/missions/InitiativeItem";
import { requireAccount } from "@/features/profile/account";
import { isGrownUp } from "@/features/profile/options";

export const metadata: Metadata = { title: "Bhakti Tanpa Disuruh" };

export default async function InitiativePage({ searchParams }: PageProps<"/missions/initiative">) {
  const { user, profile } = await requireAccount();
  const [{ tersimpan }, journey, initiatives] = await Promise.all([
    searchParams,
    getJourney(),
    getMyInitiatives(user.id),
  ]);

  return (
    <>
      <PageHeader
        title="Bhakti Tanpa Disuruh"
        subtitle="Catat kebaikan yang kamu lakukan atas kemauan sendiri."
        back={{ href: "/missions", label: "Misi" }}
      />
      <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
        <div className="space-y-4">
          <SavedToast
            message={tersimpan === "xp" ? "Kebaikanmu tersimpan, dan kamu mendapat XP" : "Kebaikanmu tersimpan"}
          />
          <Card>
            {/* Kunci berubah setelah catatan bertambah, sehingga formulir kembali kosong. */}
            <InitiativeForm
              key={initiatives[0]?.id ?? "baru"}
              today={journey.today}
              canShare={!isGrownUp(profile.age_group)}
            />
          </Card>
          <p className="text-sm text-muted">
            XP diberikan untuk catatan pertama setiap hari. Tidak perlu foto sebagai bukti.
          </p>
        </div>

        <section aria-labelledby="catatanmu">
          <SectionTitle id="catatanmu" className="mb-4">
            Catatanmu
          </SectionTitle>
          {initiatives.length === 0 ? (
            <EmptyState scene="sprout" title="Belum ada catatan" description="Kebaikan kecil juga boleh ditulis." />
          ) : (
            <ul className="space-y-3">
              {initiatives.map((item) => (
                <InitiativeItem key={item.id} item={item}>
                  {item.is_shared && <p className="mt-1 text-sm text-link">Dibagikan kepada wali</p>}
                  <ConfirmAction
                    label="Hapus catatan"
                    question="Catatan ini akan dihapus permanen. XP-mu tetap."
                    confirmLabel="Hapus"
                    action={deleteInitiative.bind(null, item.id)}
                  />
                </InitiativeItem>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
