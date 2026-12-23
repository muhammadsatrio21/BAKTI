import { FormAlert } from "@/components/ui/FormAlert";
import type { FormState } from "@/lib/auth/actions";

/** Menampilkan jawaban server di atas tombol utama. */
export function FormStatus({ state }: { state: FormState }) {
  if (!state.message || state.status === "success") return null;
  return <FormAlert tone={state.status === "error" ? "error" : "notice"}>{state.message}</FormAlert>;
}
