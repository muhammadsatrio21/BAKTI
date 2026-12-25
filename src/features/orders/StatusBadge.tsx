import { CircleAlert, CircleCheck, CircleX, Clock, Hourglass, type LucideIcon } from "lucide-react";
import { STATUSES, type OrderStatus } from "./config";

export const STATUS_STYLES: Record<OrderStatus, { Icon: LucideIcon; tone: string }> = {
  pending_payment: { Icon: Clock, tone: "bg-notice-bg text-notice" },
  proof_submitted: { Icon: Hourglass, tone: "bg-primary-soft text-link" },
  under_review: { Icon: Hourglass, tone: "bg-primary-soft text-link" },
  verified: { Icon: CircleCheck, tone: "bg-success-bg text-success" },
  rejected: { Icon: CircleAlert, tone: "bg-danger-bg text-danger" },
  cancelled: { Icon: CircleX, tone: "bg-surface-2 text-muted" },
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  const { Icon, tone } = STATUS_STYLES[status];
  return (
    <span className={`inline-flex min-h-8 items-center gap-1.5 rounded-button px-3 py-1 text-sm font-semibold ${tone}`}>
      <Icon aria-hidden size={16} className="shrink-0" />
      {STATUSES[status].label}
    </span>
  );
}

export const SimulationBadge = () => (
  <span className="inline-flex min-h-8 items-center rounded-button border border-dashed border-notice px-3 text-sm font-semibold text-notice">
    Simulasi
  </span>
);
