import type { FormState } from "@/lib/auth/actions";

export const readText = (formData: FormData, name: string) => {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
};

/** Mengumpulkan kesalahan kolom. Mengembalikan `null` jika semuanya valid. */
export function collectErrors(errors: Record<string, string | undefined>): FormState | null {
  const found = Object.entries(errors).filter((entry): entry is [string, string] => Boolean(entry[1]));
  return found.length ? { status: "error", fieldErrors: Object.fromEntries(found) } : null;
}
