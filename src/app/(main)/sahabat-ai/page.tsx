import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { FormAlert } from "@/components/ui/FormAlert";
import { ChatRoom } from "@/features/companion/ChatRoom";
import { ChatScene } from "@/features/companion/ChatScene";
import { getCompanionMode, type CompanionMode } from "@/features/companion/config";
import { getCompanionSettings, getConversations, getMessages, isAllowedByGuardian } from "@/features/companion/data";
import { getGuides } from "@/features/companion/guides";
import { HistoryPanel } from "@/features/companion/HistoryPanel";
import { getRefs } from "@/features/companion/refs";
import { isCompanionConfigured } from "@/features/companion/service";
import { Welcome } from "@/features/companion/Welcome";
import { requireAccount } from "@/features/profile/account";
import { isUuid } from "@/lib/ids";

export const metadata: Metadata = { title: "Sahabat Bhakti AI" };

const GREETINGS: Record<CompanionMode, string> = {
  ready:
    "Halo, aku Sahabat Bhakti AI. Aku program AI, bukan manusia. Apa yang ingin kamu pelajari tentang adab atau keluarga?",
  offline: "Halo! Pilih satu pertanyaan di bawah. Jawabannya sudah ditulis BHAKTI.",
  guardian: "Halo! Pilih satu pertanyaan di bawah. Jawabannya sudah ditulis BHAKTI.",
  guided: "Halo! Mau belajar apa hari ini? Pilih satu pertanyaan di bawah, ya.",
};

export default async function CompanionPage({ searchParams }: PageProps<"/sahabat-ai">) {
  const { user, profile, preferences } = await requireAccount();
  const { percakapan, baru } = await searchParams;
  const isTeen = profile.age_group === "teen";
  const [settings, conversations, isAllowed] = await Promise.all([
    getCompanionSettings(),
    getConversations(),
    isTeen ? isAllowedByGuardian(user.id) : false,
  ]);
  const mode = getCompanionMode(profile.age_group, isAllowed, isCompanionConfigured());
  const isChild = profile.age_group === "under_13";
  const isIslamic = preferences.content === "islamic";

  const opened = mode === "ready" ? conversations.find(({ id }) => id === percakapan) : undefined;
  const messages = opened ? await getMessages(opened.id) : [];
  const conversationId = opened?.id ?? (isUuid(baru) ? baru : crypto.randomUUID());

  return (
    <>
      <PageHeader
        title={isChild ? "Sahabat Bhakti" : "Sahabat Bhakti AI"}
        subtitle={isChild ? "Belajar adab, satu pertanyaan setiap kali." : "Teman belajar adab dan komunikasi."}
        art={<ChatScene />}
      />
      {mode === "ready" && !settings ? (
        <Welcome />
      ) : (
        <div className="space-y-5">
          {mode === "offline" && (
            <FormAlert tone="notice">
              Layanan AI belum dihubungkan, jadi kamu belum bisa bertanya bebas. Pertanyaan di bawah dijawab dengan
              tulisan BHAKTI, bukan AI.
            </FormAlert>
          )}
          {mode === "guardian" && (
            <FormAlert tone="notice">
              Untuk bertanya kepada AI, minta walimu mengizinkannya di halaman Keluarga. Sementara itu, pertanyaan di
              bawah dijawab dengan tulisan BHAKTI, bukan AI.
            </FormAlert>
          )}
          <ChatRoom
            // Percakapan lain berarti ruang yang benar-benar baru.
            key={opened?.id ?? (isUuid(baru) ? baru : "awal")}
            mode={mode}
            greeting={GREETINGS[mode]}
            guides={getGuides({ isChild, isIslamic })}
            refs={getRefs(isIslamic)}
            conversationId={conversationId}
            initialMessages={messages}
            isChild={isChild}
          />
          {(mode === "ready" || conversations.length > 0) && (
            <HistoryPanel
              isSaving={mode === "ready" ? (settings?.save_history ?? false) : undefined}
              conversations={conversations}
              currentId={opened?.id}
            />
          )}
        </div>
      )}
    </>
  );
}
