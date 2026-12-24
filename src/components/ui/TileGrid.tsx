import { IconTile, type IconTileProps } from "./IconTile";

/** Susunan yang selalu penuh sampai tepi, berapa pun jumlah kartunya. */
const COLUMNS: Record<number, string> = {
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
  // Di HP: tiga kartu di atas, dua di bawah.
  5: "grid-cols-6 *:col-span-2 [&>:nth-child(n+4)]:col-span-3 md:grid-cols-5 md:*:col-span-1 md:[&>:nth-child(n+4)]:col-span-1",
};

/** Deretan pintasan bergambar ikon, dipakai di Beranda dan Ibadah. */
export function TileGrid({ label, tiles }: { label: string; tiles: IconTileProps[] }) {
  return (
    <ul aria-label={label} className={`grid gap-2 min-[360px]:gap-2.5 md:gap-4 ${COLUMNS[tiles.length] ?? "grid-cols-2"}`}>
      {tiles.map((tile) => (
        <li key={tile.href} className="min-w-0">
          <IconTile {...tile} layout="compact" />
        </li>
      ))}
    </ul>
  );
}
