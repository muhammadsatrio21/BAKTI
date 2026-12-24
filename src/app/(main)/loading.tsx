/** Kerangka halaman yang tampil selama data dimuat, dengan susunan kolom yang sama. */
export default function Loading() {
  return (
    <div role="status" className="animate-pulse pt-22 md:pt-8">
      <span className="sr-only">Memuat halaman</span>
      <div className="h-9 w-3/5 max-w-sm rounded-input bg-surface-2" />
      <div className="mt-3 h-5 w-2/5 max-w-60 rounded-input bg-surface-2" />
      <div className="page-split mt-7">
        <div className="space-y-4">
          <div className="h-52 rounded-hero bg-surface-2" />
          <div className="h-20 rounded-card bg-surface-2" />
          <div className="h-20 rounded-card bg-surface-2" />
        </div>
        <div className="space-y-4">
          <div className="h-52 rounded-hero bg-surface-2" />
          <div className="h-20 rounded-card bg-surface-2" />
        </div>
      </div>
    </div>
  );
}
