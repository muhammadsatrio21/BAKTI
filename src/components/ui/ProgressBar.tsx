type ProgressBarProps = { percent: number; label: string; tone?: "default" | "hero"; className?: string };

export function ProgressBar({ percent, label, tone = "default", className = "" }: ProgressBarProps) {
  const value = Math.min(100, Math.max(0, percent));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`h-3 overflow-hidden rounded-full ${tone === "hero" ? "bg-white/25" : "bg-sage/45"} ${className}`}
    >
      <div
        className={`h-full animate-fill rounded-full transition-[width] duration-500 ease-(--ease-calm) ${tone === "hero" ? "bg-gold" : "bg-action"}`}
        style={{ width: `${value}%` }}
      />
    </div>
  );
}
