"use client";

import { useActionState } from "react";
import { FormStatus } from "@/components/auth/FormStatus";
import { useAuthForm } from "@/components/auth/useAuthForm";
import { LegalName } from "@/components/legal/LegalName";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { FormAlert } from "@/components/ui/FormAlert";
import { TextInput } from "@/components/ui/TextInput";
import { tryFormAction } from "@/lib/tryAction";
import { approveCode, previewCode, type PreviewState } from "./actions";
import { CONSENT_POINTS, validateCode } from "./consent";

/** Dua tahap: masukkan kode, lalu periksa nama anak dan setujui. */
export function GuardianApproval() {
  const { state, isPending, formProps, field } = useAuthForm({
    action: previewCode,
    initialValues: { code: "" },
    validators: { code: validateCode },
  });
  const { child } = state as PreviewState;

  if (child) return <ApprovalForm key={child.code} child={child} />;

  return (
    <form {...formProps} className="space-y-4">
      <TextInput
        {...field("code")}
        label="Kode dari anak"
        placeholder="ABCD-2345"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        maxLength={12}
      />
      <FormStatus state={state} />
      <Button type="submit" isLoading={isPending} loadingText="Memeriksa">
        Periksa kode
      </Button>
    </form>
  );
}

const approve = tryFormAction(approveCode);

function ApprovalForm({ child }: { child: NonNullable<PreviewState["child"]> }) {
  const [state, action, isPending] = useActionState(approve, { status: "idle" });

  if (state.status === "success") return <FormAlert tone="success">{state.message}</FormAlert>;

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="approved_code" value={child.code} />
      <div>
        <p className="text-sm font-semibold text-muted">Akun yang akan diaktifkan</p>
        <p className="font-heading text-lg font-semibold break-words">{child.name}</p>
        <p className="text-muted">{child.ageLabel}</p>
      </div>
      <div>
        <p className="font-semibold">Yang kamu setujui</p>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[0.9375rem] marker:text-link">
          {CONSENT_POINTS.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <p className="mt-3 text-[15px]">
          Selengkapnya ada di <LegalName document="privacy" /> dan <LegalName document="terms" />.
        </p>
      </div>
      <Checkbox name="guardian_consent" error={state.fieldErrors?.guardian_consent}>
        Saya orang tua atau wali anak ini, dan saya menyetujui penggunaan bhakti.
      </Checkbox>
      <FormStatus state={state} />
      <Button type="submit" isLoading={isPending} loadingText="Mengaktifkan">
        Setujui dan aktifkan
      </Button>
    </form>
  );
}
