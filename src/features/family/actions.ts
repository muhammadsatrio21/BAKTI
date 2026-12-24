"use server";

import { revalidatePath } from "next/cache";
import { getAgeLabel, type AgeGroup } from "@/features/profile/options";
import { requireAccount, requireDatabase } from "@/features/profile/account";
import type { FormState } from "@/lib/auth/actions";
import { requireUser } from "@/lib/auth/session";
import { getDatabaseErrorMessage } from "@/lib/database/errors";
import { readText } from "@/lib/forms";
import { CONSENT_VERSION, normalizeCode, validateCode } from "./consent";

export type PreviewState = FormState & { child?: { code: string; name: string; ageLabel: string } };

/** Dipanggil akun di bawah 18 tahun yang belum disetujui, jadi tidak memakai requireAccount. */
export async function createGuardianCode(): Promise<{ error?: string }> {
  await requireUser();
  const supabase = await requireDatabase();
  const { error } = await supabase.rpc("create_guardian_code");
  if (error) return { error: getDatabaseErrorMessage(error) };
  revalidatePath("/onboarding");
  return {};
}

/** Wali melihat nama anak lebih dulu, supaya tidak salah menyetujui. */
export async function previewCode(_previous: PreviewState, formData: FormData): Promise<PreviewState> {
  await requireAccount();
  const rawCode = readText(formData, "code");
  const codeError = validateCode(rawCode);
  if (codeError) return { status: "error", fieldErrors: { code: codeError } };

  const code = normalizeCode(rawCode);
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .rpc("preview_guardian_code", { p_code: code })
    .maybeSingle<{ child_name: string; age_group: AgeGroup }>();
  if (error) return { status: "error", message: getDatabaseErrorMessage(error) };
  if (!data) return { status: "error", fieldErrors: { code: getDatabaseErrorMessage({ message: "code_invalid" }) } };

  return {
    status: "success",
    child: { code, name: data.child_name, ageLabel: getAgeLabel(data.age_group) },
  };
}

export async function approveCode(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAccount();
  if (formData.get("guardian_consent") !== "on") {
    return { status: "error", fieldErrors: { guardian_consent: "Centang persetujuan untuk melanjutkan." } };
  }

  const supabase = await requireDatabase();
  const { error } = await supabase.rpc("approve_guardian_code", {
    p_code: normalizeCode(readText(formData, "approved_code")),
    p_consent_version: CONSENT_VERSION,
  });
  if (error) return { status: "error", message: getDatabaseErrorMessage(error) };

  revalidatePath("/family");
  return { status: "success", message: "Akun anak sudah aktif. Anak bisa melanjutkan di perangkatnya." };
}

/** Wali memperbarui usia anak, misalnya saat anak sudah 13 atau 18 tahun. */
export async function setChildAgeGroup(childId: string, ageGroup: string): Promise<{ error?: string }> {
  await requireAccount();
  const supabase = await requireDatabase();
  const { error } = await supabase.rpc("set_child_age_group", { p_child: childId, p_age_group: ageGroup });
  if (error) return { error: getDatabaseErrorMessage(error) };
  revalidatePath("/family");
  return {};
}

const PERMISSION_RPC = { media: "set_child_media", ai: "set_child_ai" } as const;

/** Wali membuka atau menutup izin tambahan: foto dan suara, atau bertanya kepada AI. */
export async function setChildPermission(
  childId: string,
  permission: keyof typeof PERMISSION_RPC,
  isAllowed: boolean,
): Promise<{ error?: string }> {
  await requireAccount();
  if (!Object.hasOwn(PERMISSION_RPC, permission)) return { error: getDatabaseErrorMessage({ message: "" }) };
  const supabase = await requireDatabase();
  const { error } = await supabase.rpc(PERMISSION_RPC[permission], { p_child: childId, p_allow: isAllowed === true });
  if (error) return { error: getDatabaseErrorMessage(error) };
  revalidatePath("/family");
  return {};
}

export async function withdrawConsent(childId: string): Promise<{ error?: string }> {
  await requireAccount();
  const supabase = await requireDatabase();
  const { error } = await supabase.rpc("withdraw_guardian_consent", { p_child: childId });
  if (error) return { error: getDatabaseErrorMessage(error) };
  revalidatePath("/family");
  return {};
}
