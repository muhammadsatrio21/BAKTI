"use client";

import { Check, Copy, MessageCircle, Share2 } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/Button";
import { ChipGroup } from "@/components/ui/ChipGroup";
import { FormAlert } from "@/components/ui/FormAlert";
import { TextArea } from "@/components/ui/TextArea";
import type { AgeGroup, ContentPreference, FamilyContext } from "@/features/profile/options";
import { getMessageTemplates, getWhatsAppLink, hasBlank, MESSAGE_KINDS, MESSAGE_MAX, type MessageKind } from "./config";

type Recipient = { label: string; phone?: string };
type MessageComposerProps = {
  recipients: Recipient[];
  content: ContentPreference;
  familyContext: FamilyContext;
  ageGroup: AgeGroup;
};

const noop = () => () => {};

/** Menyusun pesan di perangkat pengguna. BHAKTI tidak mengirim dan tidak menyimpannya. */
export function MessageComposer({ recipients, content, familyContext, ageGroup }: MessageComposerProps) {
  const [recipientIndex, setRecipientIndex] = useState(0);
  const [kind, setKind] = useState<MessageKind>("terima-kasih");
  const [text, setText] = useState("");
  /** Tulisan sebelum contoh dipakai, supaya bisa dikembalikan. */
  const [previous, setPrevious] = useState("");
  const [isCopied, setIsCopied] = useState(false);
  const [error, setError] = useState<string>();
  const canShare = useSyncExternalStore(
    noop,
    () => typeof navigator.share === "function",
    () => false,
  );

  const recipient = recipients[recipientIndex];
  const audience = { content, familyContext, ageGroup };
  const templates = getMessageTemplates(kind, { ...audience, to: recipient.label });
  const isEmpty = !text.trim();

  /** Contoh yang belum diubah, untuk penerima mana pun, aman diganti tanpa menawarkan pengembalian. */
  const isUntouched = (value: string) =>
    recipients.some(({ label }) =>
      (Object.keys(MESSAGE_KINDS) as MessageKind[]).some((id) =>
        getMessageTemplates(id, { ...audience, to: label }).includes(value),
      ),
    );

  function write(value: string) {
    setText(value);
    setIsCopied(false);
    setError(undefined);
  }

  function chooseTemplate(template: string) {
    setPrevious(isEmpty || isUntouched(text) ? "" : text);
    write(template);
  }

  function chooseRecipient(index: number) {
    // Contoh yang belum diubah ikut memakai panggilan penerima baru.
    const position = templates.indexOf(text);
    if (position >= 0) write(getMessageTemplates(kind, { ...audience, to: recipients[index].label })[position]);
    setRecipientIndex(index);
  }

  async function share() {
    try {
      await navigator.share({ text });
    } catch (reason) {
      // Pengguna menutup menu berbagi. Itu bukan kesalahan.
      if (!(reason instanceof DOMException && reason.name === "AbortError")) {
        setError("Menu berbagi belum bisa dibuka. Salin pesannya, lalu tempel di aplikasi pilihanmu.");
      }
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
    } catch {
      setError("Pesan belum bisa disalin. Tekan lama pada tulisannya, lalu pilih Salin.");
    }
  }

  return (
    <div className="grid gap-7 lg:grid-cols-2 lg:items-start">
      <div className="space-y-6">
        <ChipGroup
          type="radio"
          name="recipient"
          label="Untuk siapa"
          options={Object.fromEntries(recipients.map(({ label }, index) => [`r${index}`, { label }]))}
          value={[`r${recipientIndex}`]}
          onToggle={(id) => chooseRecipient(Number(id.slice(1)))}
        />
        <ChipGroup
          type="radio"
          name="kind"
          label="Jenis pesan"
          options={MESSAGE_KINDS}
          value={[kind]}
          onToggle={(id) => setKind(id as MessageKind)}
        />
        <section aria-labelledby="contoh">
          <h2 id="contoh" className="mb-2 text-sm font-bold">
            Contoh yang bisa kamu ubah
          </h2>
          <ul className="space-y-2">
            {templates.map((template) => (
              <li key={template}>
                <button
                  type="button"
                  aria-pressed={text === template}
                  onClick={() => chooseTemplate(template)}
                  className="min-h-12 w-full rounded-input border border-line bg-surface px-4 py-3 text-left leading-relaxed break-words shadow-card transition-colors hover:border-input-line aria-pressed:border-action aria-pressed:bg-primary-soft"
                >
                  {template}
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="space-y-4 rounded-card border border-line bg-surface p-4 shadow-card sm:p-5">
        <TextArea
          name="message"
          label={`Pesan untuk ${recipient.label}`}
          rows={6}
          maxLength={MESSAGE_MAX}
          placeholder="Pilih contoh, atau tulis dengan kata-katamu sendiri."
          value={text}
          onChange={(event) => write(event.target.value)}
        />
        {previous && (
          <button
            type="button"
            onClick={() => {
              write(previous);
              setPrevious("");
            }}
            className="inline-flex min-h-11 items-center rounded-md font-semibold text-link underline underline-offset-4"
          >
            Kembalikan tulisanku tadi
          </button>
        )}
        {hasBlank(text) && <FormAlert tone="notice">Lanjutkan bagian “...” dengan ceritamu sendiri.</FormAlert>}
        {isEmpty ? (
          <Button disabled>
            <MessageCircle aria-hidden size={20} />
            Buka di WhatsApp
          </Button>
        ) : (
          <a
            href={getWhatsAppLink(text.trim(), recipient.phone)}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-13.5 w-full items-center justify-center gap-2 rounded-button bg-action px-6 py-3 font-heading font-semibold text-on-action transition-colors hover:bg-action-hover"
          >
            <MessageCircle aria-hidden size={20} />
            Buka di WhatsApp
          </a>
        )}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))] gap-2.5">
          <Button variant="secondary" disabled={isEmpty} onClick={copy} className="px-3">
            {isCopied ? <Check aria-hidden size={19} /> : <Copy aria-hidden size={19} />}
            <span role="status">{isCopied ? "Tersalin" : "Salin"}</span>
          </Button>
          {canShare && (
            <Button variant="secondary" disabled={isEmpty} onClick={share} className="px-3">
              <Share2 aria-hidden size={19} />
              Bagikan
            </Button>
          )}
        </div>
        {error && <FormAlert tone="error">{error}</FormAlert>}
        <p className="text-sm text-muted">
          Pesan baru terkirim setelah kamu menekan kirim di WhatsApp atau aplikasi lain. BHAKTI tidak menyimpan tulisan
          ini, jadi salin dulu kalau ingin dipakai lagi.
        </p>
      </div>
    </div>
  );
}
