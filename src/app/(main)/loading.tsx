/** Kerangka abu-abu yang tampil selama data dimuat. */
export default function Loading() {
  return (
    <div role="status" className="animate-pulse space-y-4 pt-24">
      <span className="sr-only">Memuat halaman</span>
      <div className="h-9 w-3/5 rounded-input bg-surface-2" />
      <div className="h-44 rounded-hero bg-surface-2" />
      <div className="h-20 rounded-card bg-surface-2" />
      <div className="h-20 rounded-card bg-surface-2" />
    </div>
  );
}
