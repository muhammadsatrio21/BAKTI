/** Kerangka halaman yang tampil selama data dimuat, dengan susunan kartu yang sama seperti Bento Grid. */
export default function Loading() {
  return (
    <div role="status" className="animate-pulse pt-22 md:pt-8">
      <span className="sr-only">Memuat halaman</span>
      <div className="h-9 w-3/5 max-w-sm rounded-input bg-surface-2" />
      <div className="mt-3 h-5 w-2/5 max-w-60 rounded-input bg-surface-2" />
      <div className="mt-7 grid gap-5 md:gap-6">
        <div className="bento-pair">
          <div className="h-56 rounded-hero bg-surface-2" />
          <div className="h-56 rounded-hero bg-surface-2" />
        </div>
        <div className="bento-pair">
          <div className="grid content-start gap-3">
            <div className="h-18 rounded-card bg-surface-2" />
            <div className="h-18 rounded-card bg-surface-2" />
            <div className="h-18 rounded-card bg-surface-2" />
          </div>
          <div className="grid content-start gap-3">
            <div className="h-18 rounded-card bg-surface-2" />
            <div className="h-18 rounded-card bg-surface-2" />
          </div>
        </div>
      </div>
    </div>
  );
}
