import { EmptyScene, type EmptySceneName } from "@/components/brand/EmptyScene";
import { LinkButton } from "./LinkButton";

type EmptyStateProps = {
  scene: EmptySceneName;
  title: string;
  description?: string;
  /** Langkah berikutnya yang masuk akal. Kosongkan jika formulirnya sudah terlihat di halaman yang sama. */
  action?: { href: string; label: string };
  className?: string;
};

/** Tampilan saat belum ada isi: gambar, penjelasan singkat, dan satu tindakan. */
export function EmptyState({ scene, title, description, action, className = "" }: EmptyStateProps) {
  return (
    <div
      className={`relative isolate flex animate-fade-in flex-col items-center overflow-hidden rounded-card border border-line bg-surface px-5 pt-7 pb-12 text-center shadow-card ${className}`}
    >
      <svg
        aria-hidden
        viewBox="0 0 400 40"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 -z-10 h-10 w-full"
      >
        <path d="M0 14c70-10 120 20 210 20S340 2 400 6v34H0Z" fill="var(--primary-soft)" />
      </svg>
      <EmptyScene name={scene} className="h-22" />
      <p className="mt-3 font-heading text-lg leading-snug font-semibold text-balance">{title}</p>
      {description && <p className="mt-1 max-w-sm text-balance text-muted">{description}</p>}
      {action && (
        <LinkButton href={action.href} variant="gold" size="compact" className="mt-4">
          {action.label}
        </LinkButton>
      )}
    </div>
  );
}
