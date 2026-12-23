"use client";

import { UserRound } from "lucide-react";
import { FormStatus } from "@/components/auth/FormStatus";
import { useAuthForm } from "@/components/auth/useAuthForm";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { RadioCards } from "@/components/ui/RadioCards";
import { TextInput } from "@/components/ui/TextInput";
import { savePersonalization } from "./actions";
import { AVATAR_ICONS } from "./AvatarBadge";
import { AVATARS, CONTENT_PREFERENCES, FAMILY_CONTEXTS, requireOption, validateDisplayName } from "./options";

type PersonalizationFormProps = {
  source: "onboarding" | "settings";
  initial: { display_name: string; avatar: string; content: string; family_context: string };
};

export function PersonalizationForm({ source, initial }: PersonalizationFormProps) {
  const { state, isPending, formProps, field } = useAuthForm({
    action: savePersonalization,
    initialValues: initial,
    validators: {
      display_name: validateDisplayName,
      avatar: requireOption(AVATARS, "Pilih avatar."),
      content: requireOption(CONTENT_PREFERENCES, "Pilih preferensi konten."),
      family_context: requireOption(FAMILY_CONTEXTS, "Pilih salah satu."),
    },
  });

  return (
    <form {...formProps} className="space-y-7">
      <input type="hidden" name="source" value={source} />
      <TextInput
        {...field("display_name")}
        label="Nama tampilan"
        placeholder="Nama panggilanmu"
        autoComplete="nickname"
        maxLength={40}
        icon={UserRound}
      />
      <RadioCards {...field("avatar")} label="Avatar" options={AVATARS} icons={AVATAR_ICONS} layout="grid" />
      <RadioCards {...field("content")} label="Preferensi konten" options={CONTENT_PREFERENCES} />
      <RadioCards
        {...field("family_context")}
        label="Keadaan keluargamu"
        hint="Hanya dipakai untuk memilih misi yang pas, dan tidak ditampilkan kepada siapa pun."
        options={FAMILY_CONTEXTS}
      />
      <FormStatus state={state} />
      {state.status === "success" && <FormAlert tone="success">{state.message}</FormAlert>}
      <Button type="submit" isLoading={isPending} loadingText="Menyimpan">
        {source === "onboarding" ? "Lanjutkan" : "Simpan perubahan"}
      </Button>
    </form>
  );
}
