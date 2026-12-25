import { MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, SectionTitle } from "@/components/ui/Card";
import { ConfirmAction } from "@/components/ui/ConfirmAction";
import { deleteContact } from "@/features/care/actions";
import { toWhatsAppNumber } from "@/features/care/config";
import { ContactForm } from "@/features/care/ContactForm";
import { getContacts } from "@/features/care/data";
import { requireAccount } from "@/features/profile/account";

export const metadata: Metadata = { title: "Hubungi orang tua" };

const BUTTON = "flex min-h-12 items-center justify-center gap-2 rounded-input px-4 font-semibold transition-colors";

export default async function ContactsPage() {
  const { profile } = await requireAccount();
  const title = profile.age_group === "senior" ? "Hubungi Keluarga" : "Hubungi Orang Tua";
  const contacts = await getContacts();

  return (
    <>
      <PageHeader title={title} back={{ href: "/family/care", label: "Bhakti Care" }} />
      <div className="grid gap-7 lg:grid-cols-2 lg:items-start">
        {contacts.length > 0 && (
          <ul className="space-y-3">
            {contacts.map(({ id, label, phone }) => (
              <li key={id} className="rounded-card border border-line bg-surface p-4 shadow-card">
                <h2 className="font-heading text-lg font-semibold break-words">{label}</h2>
                <p className="text-muted tabular-nums">{phone}</p>
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <a href={`tel:${phone}`} className={`${BUTTON} bg-action text-on-action hover:bg-action-hover`}>
                    <Phone aria-hidden size={19} />
                    Telepon
                  </a>
                  <a
                    href={`https://wa.me/${toWhatsAppNumber(phone)}`}
                    target="_blank"
                    rel="noreferrer"
                    className={`${BUTTON} border border-input-line text-link hover:bg-surface-2`}
                  >
                    <MessageCircle aria-hidden size={19} />
                    WhatsApp
                  </a>
                </div>
                <ConfirmAction
                  label="Hapus kontak"
                  question={`Nomor ${label} dihapus dari BHAKTI. Kontak di HP-mu tidak berubah.`}
                  confirmLabel="Hapus"
                  action={deleteContact.bind(null, id)}
                />
              </li>
            ))}
          </ul>
        )}
        <Card aria-labelledby="tambah-kontak">
          <SectionTitle id="tambah-kontak" className="mb-4">
            Tambah kontak
          </SectionTitle>
          <ContactForm key={contacts.length} />
          <p className="mt-4 text-sm text-muted">Nomor hanya bisa dilihat olehmu.</p>
        </Card>
      </div>
    </>
  );
}
