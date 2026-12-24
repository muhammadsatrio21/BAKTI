import { IconTile, type IconTileProps } from "./IconTile";

/** Susunan yang selalu penuh sampai tepi, berapa pun jumlah kartunya. */
const COLUMNS: Record<number, string> = {
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
  // Di HP: tiga kartu di atas, dua di bawah.
  5: "grid-cols-6 *:col-span-2 [&>:nth-child(n+4)]:col-span-3 md:grid-cols-5 md:*:col-span-1 md:[&>:nth-child(n+4)]:col-span-1",
  6: "grid-cols-3 md:grid-cols-6",
  // Empat di atas, tiga di bawah, sampai layarnya cukup lebar untuk sebaris.
  7: "grid-cols-12 *:col-span-3 [&>:nth-child(n+5)]:col-span-4 xl:grid-cols-7 xl:*:col-span-1 xl:[&>:nth-child(n+5)]:col-span-1",
  8: "grid-cols-4 xl:grid-cols-8",
};

type TileGridProps = {
  label: string;
  tiles: IconTileProps[];
  /** Kartu besar, paling banyak tiga sebaris. */
  isLarge?: boolean;
  /** Berdampingan dengan kartu lain di layar lebar, jadi tingginya mengikuti kartu itu. */
  isHalf?: boolean;
};

const LARGE_COLUMNS: Record<number, string> = {
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-2",
  5: "grid-cols-6 *:col-span-2 [&>:nth-child(n+4)]:col-span-3",
  6: "grid-cols-3",
  7: "grid-cols-2 md:grid-cols-4",
  8: "grid-cols-2 md:grid-cols-4",
};

/** Deretan pintasan bergambar ikon, dipakai di Beranda dan Ibadah. */
export function TileGrid({ label, tiles, isLarge = false, isHalf = false }: TileGridProps) {
  return (
    <ul
      aria-label={label}
      className={`grid gap-2 min-[360px]:gap-2.5 md:gap-4 ${isHalf ? "lg:h-full" : ""} ${(isLarge ? LARGE_COLUMNS : COLUMNS)[tiles.length] ?? "grid-cols-2"}`}
    >
      {tiles.map((tile) => (
        <li key={tile.href} className="min-w-0">
          <IconTile {...tile} layout={isLarge ? "large" : "compact"} />
        </li>
      ))}
    </ul>
  );
}
