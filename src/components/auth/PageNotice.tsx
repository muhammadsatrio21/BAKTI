import { FormAlert } from "@/components/ui/FormAlert";
import { getPageNotice } from "@/lib/auth/messages";

/** Pesan di atas formulir berdasarkan ?status=... di alamat halaman. */
export function PageNotice({ status }: { status: string | string[] | undefined }) {
  const notice = getPageNotice(status);
  if (!notice) return null;
  return (
    <div className="mb-6">
      <FormAlert tone={notice.tone}>{notice.text}</FormAlert>
    </div>
  );
}
