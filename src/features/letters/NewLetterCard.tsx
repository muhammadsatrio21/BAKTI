import { Card, SectionTitle } from "@/components/ui/Card";
import { requireAccount } from "@/features/profile/account";
import { getDefaultRecipient, getTemplateIds } from "./config";
import { NewLetterForm } from "./NewLetterForm";

export async function NewLetterCard() {
  const { profile, preferences } = await requireAccount();
  return (
    <Card aria-labelledby="surat-baru">
      <SectionTitle id="surat-baru">Tulis surat baru</SectionTitle>
      <p className="mt-1 mb-5 text-muted">Pilih awalan yang membantu. Semua kalimatnya bisa kamu ubah.</p>
      <NewLetterForm
        defaultRecipient={getDefaultRecipient(profile.age_group)}
        templateIds={getTemplateIds(preferences.family_context)}
      />
    </Card>
  );
}
