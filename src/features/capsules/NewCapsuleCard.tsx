import { Card, SectionTitle } from "@/components/ui/Card";
import { requireAccount } from "@/features/profile/account";
import { getToday } from "@/lib/dates";
import { CapsuleEditor } from "./CapsuleEditor";
import { EMPTY_CAPSULE } from "./config";

export async function NewCapsuleCard() {
  const { preferences } = await requireAccount();
  return (
    <Card aria-labelledby="kapsul-baru">
      <SectionTitle id="kapsul-baru" className="mb-4">
        Buat kapsul waktu
      </SectionTitle>
      <CapsuleEditor id={crypto.randomUUID()} initial={EMPTY_CAPSULE} today={getToday(preferences.timezone)} />
      <LockNote />
    </Card>
  );
}

/** Penjelasan jujur tentang arti "terkunci". */
export function LockNote() {
  return (
    <p className="mt-4 text-sm text-muted">
      Kunci tanggal diatur oleh server BHAKTI: selama terkunci, isinya tidak ditampilkan di aplikasi. Kunci ini bukan
      enkripsi, jadi jangan menyimpan kata sandi atau nomor penting di dalamnya.
    </p>
  );
}
