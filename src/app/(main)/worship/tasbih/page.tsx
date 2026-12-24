import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { requireIslamicContent } from "@/features/dhikr/access";
import { DEFAULT_TASBIH, isTarget, type Tasbih } from "@/features/dhikr/tasbih";
import { TasbihCounter } from "@/features/dhikr/TasbihCounter";
import { requireDatabase } from "@/features/profile/account";

export const metadata: Metadata = { title: "Tasbih digital" };

export default async function TasbihPage({ searchParams }: PageProps<"/worship/tasbih">) {
  await requireIslamicContent();
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("tasbih_counters")
    .select("count, target, vibrate")
    .maybeSingle<Tasbih>();
  if (error) throw new Error("Tasbih gagal dimuat", { cause: error });

  const saved = data ?? DEFAULT_TASBIH;
  // Halaman zikir mengirim target sesuai jumlah yang disebut di hadisnya.
  const requested = Number((await searchParams).target);
  const hasRequest = isTarget(requested);

  return (
    <>
      <PageHeader title="Tasbih digital" back={{ href: "/worship", label: "Ibadah" }} />
      <TasbihCounter
        key={hasRequest ? requested : "tersimpan"}
        initial={hasRequest ? { ...saved, target: requested } : saved}
        askReset={hasRequest && saved.count > 0}
      />
    </>
  );
}
