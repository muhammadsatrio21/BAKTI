import { CircleAlert, CircleCheck, Info } from "lucide-react";
import type { ReactNode } from "react";

const TONES = {
  error: { Icon: CircleAlert, className: "bg-danger-bg text-danger" },
  success: { Icon: CircleCheck, className: "bg-success-bg text-success" },
  notice: { Icon: Info, className: "bg-notice-bg text-notice" },
};

export type AlertTone = keyof typeof TONES;

export function FormAlert({ tone, children }: { tone: AlertTone; children: ReactNode }) {
  const { Icon, className } = TONES[tone];
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex animate-fade-in items-start gap-2.5 rounded-input px-4 py-3 text-[0.9375rem] leading-6 ${className}`}
    >
      <Icon aria-hidden size={19} className="mt-0.5 shrink-0" />
      <div>{children}</div>
    </div>
  );
}
