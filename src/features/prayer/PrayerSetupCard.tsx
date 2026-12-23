import { MapPin } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { LinkButton } from "@/components/ui/LinkButton";

/** Tampil selama pengguna belum memilih kota. */
export function PrayerSetupCard() {
  return (
    <Card className="bg-primary-soft">
      <MapPin aria-hidden size={26} strokeWidth={1.6} className="text-link" />
      <h2 className="mt-3 font-heading text-lg font-semibold">Pilih kota untuk jadwal salat</h2>
      <p className="mt-1 text-muted">Cukup pilih dari daftar. GPS tidak dipakai.</p>
      <LinkButton href="/settings#jadwal-salat" className="mt-4">
        Pilih kota
      </LinkButton>
    </Card>
  );
}
