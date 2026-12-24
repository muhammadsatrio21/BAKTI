import { countActivity, KINDS, type Activity } from "./activity";

type Bar = Activity & { label: string; longLabel: string };

/** Diagram batang jumlah kegiatan, dengan angka di atas batang dan tabel rinciannya. */
export function ActivityBars({ bars, title }: { bars: Bar[]; title: string }) {
  const max = Math.max(1, ...bars.map(countActivity));
  const kinds = Object.entries(KINDS) as [keyof typeof KINDS, string][];

  return (
    <>
      <div aria-hidden className="flex h-44 items-end gap-0.5 border-b border-input-line sm:h-52">
        {bars.map((bar) => {
          const count = countActivity(bar);
          return (
            <div
              key={bar.day}
              title={`${bar.longLabel}: ${count} kegiatan`}
              className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
            >
              <span className="text-sm font-semibold tabular-nums">{count > 0 ? count : ""}</span>
              <span
                className="w-full max-w-6 animate-rise-in rounded-t-sm bg-action transition-colors group-hover:bg-action-hover"
                style={{ height: `${(count / max) * 84}%` }}
              />
            </div>
          );
        })}
      </div>
      <div aria-hidden className="mt-2 flex gap-0.5 text-center text-[0.8125rem] leading-tight text-muted">
        {bars.map(({ day, label }) => (
          <span key={day} className="min-w-0 flex-1 break-words">
            {label}
          </span>
        ))}
      </div>
      <details className="mt-3">
        <summary className="flex min-h-11 w-fit cursor-pointer items-center rounded-md font-semibold text-link underline-offset-4 hover:underline">
          Lihat rincian
        </summary>
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={`Rincian ${title}`}>
          <table className="w-full text-left text-[0.9375rem] tabular-nums">
            <caption className="sr-only">{title}</caption>
            <thead>
              <tr className="border-b border-line align-bottom text-sm text-muted">
                <th scope="col" className="py-2 pr-3 font-semibold">
                  Waktu
                </th>
                {kinds.map(([id, label]) => (
                  <th key={id} scope="col" className="px-2 py-2 text-right font-semibold">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bars.map((bar) => (
                <tr key={bar.day} className="border-b border-line last:border-0">
                  <th scope="row" className="py-2 pr-3 font-normal">
                    {bar.longLabel}
                  </th>
                  {kinds.map(([id]) => (
                    <td key={id} className="px-2 py-2 text-right">
                      {bar[id]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}
