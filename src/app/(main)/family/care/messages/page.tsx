import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { getAvailableKinds } from "@/features/care/config";
import { getContacts } from "@/features/care/data";
import { MessageComposer } from "@/features/messages/MessageComposer";
import { requireAccount } from "@/features/profile/account";

export const metadata: Metadata = { title: "Tulis pesan" };

/** Penerima umum untuk pengguna yang belum menyimpan kontak. */
const DEFAULT_RECIPIENTS = ["Ibu", "Ayah"];

export default async function MessagesPage() {
  const { profile, preferences } = await requireAccount();
  // Jika orang tua sudah wafat, ajakan mengirim pesan tidak ditampilkan.
  if (!getAvailableKinds(preferences).includes("contact")) redirect("/family/care");

  const contacts = await getContacts();
  const saved = new Set(contacts.map(({ label }) => label.trim().toLowerCase()));
  const recipients = [
    ...contacts.map(({ label, phone }) => ({ label, phone })),
    ...DEFAULT_RECIPIENTS.filter((label) => !saved.has(label.toLowerCase())).map((label) => ({ label })),
  ];

  return (
    <>
      <PageHeader
        title="Tulis Pesan"
        subtitle="Beberapa kata yang tulus sudah cukup."
        back={{ href: "/family/care", label: "Bhakti Care" }}
      />
      <MessageComposer
        recipients={recipients}
        content={preferences.content}
        familyContext={preferences.family_context}
        ageGroup={profile.age_group}
      />
      {contacts.length === 0 && (
        <p className="mt-6 text-muted">
          Ingin langsung ke nomornya?{" "}
          <Link href="/family/care/contacts" className="font-semibold text-link underline underline-offset-2">
            Simpan kontak
          </Link>{" "}
          lebih dulu. Tanpa kontak, kamu memilih penerimanya di WhatsApp.
        </p>
      )}
    </>
  );
}
