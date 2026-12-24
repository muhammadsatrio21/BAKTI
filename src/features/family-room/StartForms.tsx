"use client";

import { FormStatus } from "@/components/auth/FormStatus";
import { useAuthForm } from "@/components/auth/useAuthForm";
import { Button } from "@/components/ui/Button";
import { SelectInput } from "@/components/ui/SelectInput";
import { TextInput } from "@/components/ui/TextInput";
import { createFamily, joinFamily, previewInvite, type InviteState } from "./actions";
import { RELATIONS, validateFamilyCode, validateFamilyName, validateRelation } from "./config";

export const RELATION_OPTIONS = Object.entries(RELATIONS).map(([value, { label }]) => ({ value, label }));

export function CreateFamilyForm() {
  const { state, isPending, formProps, field } = useAuthForm({
    action: createFamily,
    initialValues: { family_name: "", relation: "" },
    validators: { family_name: validateFamilyName, relation: validateRelation },
  });

  return (
    <form {...formProps} className="space-y-4">
      <TextInput
        {...field("family_name")}
        label="Nama ruang"
        placeholder="Misalnya Keluarga Cemara"
        autoComplete="off"
        maxLength={40}
      />
      <SelectInput {...field("relation")} label="Kamu sebagai" placeholder="Pilih" options={RELATION_OPTIONS} />
      <FormStatus state={state} />
      <Button type="submit" isLoading={isPending} loadingText="Membuat">
        Buat ruang
      </Button>
    </form>
  );
}

/** Dua tahap: masukkan kode, lalu periksa pengundangnya dan setujui. */
export function JoinFamilyForm() {
  const { state, isPending, formProps, field } = useAuthForm({
    action: previewInvite,
    initialValues: { family_code: "" },
    validators: { family_code: validateFamilyCode },
  });
  const { invite } = state as InviteState;

  if (invite) return <ConfirmJoin key={invite.code} invite={invite} />;

  return (
    <form {...formProps} className="space-y-4">
      <TextInput
        {...field("family_code")}
        label="Kode undangan"
        placeholder="ABCD-2345"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        maxLength={12}
      />
      <FormStatus state={state} />
      <Button type="submit" variant="secondary" isLoading={isPending} loadingText="Memeriksa">
        Periksa kode
      </Button>
    </form>
  );
}

function ConfirmJoin({ invite }: { invite: NonNullable<InviteState["invite"]> }) {
  const { state, isPending, formProps, field } = useAuthForm({
    action: joinFamily,
    initialValues: { join_relation: "" },
    validators: { join_relation: validateRelation },
  });

  return (
    <form {...formProps} className="space-y-4">
      <input type="hidden" name="approved_code" value={invite.code} />
      <div>
        <p className="font-heading text-lg font-semibold break-words">{invite.familyName}</p>
        <p className="break-words text-muted">Diundang oleh {invite.invitedBy}</p>
      </div>
      <p className="text-[0.9375rem]">
        Anggota lain akan melihat nama tampilan, avatar, dan yang kamu tulis di ruang ini. Jurnal, ibadah, kebiasaan,
        dan misimu tetap pribadi.
      </p>
      <SelectInput {...field("join_relation")} label="Kamu sebagai" placeholder="Pilih" options={RELATION_OPTIONS} />
      <FormStatus state={state} />
      <Button type="submit" isLoading={isPending} loadingText="Bergabung">
        Setuju dan bergabung
      </Button>
    </form>
  );
}
