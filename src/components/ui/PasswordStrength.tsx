import { PASSWORD_MIN_LENGTH, getPasswordStrength } from "@/lib/validations/auth";

/** Indikator tiga tingkat. Labelnya berupa teks, jadi tidak bergantung pada warna. */
export function PasswordStrength({ id, value }: { id: string; value: string }) {
  const strength = getPasswordStrength(value);

  return (
    <div id={id} className="mt-2">
      <div aria-hidden className="flex gap-1.5">
        {[1, 2, 3].map((step) => (
          <span
            key={step}
            className={`h-1 flex-1 rounded-full transition-colors duration-200 ${
              strength && step <= strength.score ? (strength.score === 1 ? "bg-gold" : "bg-action") : "bg-line"
            }`}
          />
        ))}
      </div>
      <p className="mt-1.5 text-[0.8125rem] text-muted">
        {strength ? (
          <>
            Kekuatan: <strong className="text-ink">{strength.label}</strong>.{" "}
          </>
        ) : null}
        Minimal {PASSWORD_MIN_LENGTH} karakter, berisi huruf dan angka.
      </p>
    </div>
  );
}
