import Link from "next/link";
import { SURAHS, getAyahHref } from "./catalog";

type AyahLinkProps = { surah: number; ayah: number; translation: string };

/** Satu ayat di hasil pencarian dan daftar penanda. Teks lengkapnya dibuka di halaman bacaan. */
export function AyahLink({ surah, ayah, translation }: AyahLinkProps) {
  return (
    <Link href={getAyahHref(surah, ayah)} prefetch={false} className="group block rounded-md py-4">
      <span className="font-heading font-semibold text-link underline-offset-4 group-hover:underline">
        {SURAHS[surah - 1].name}, ayat {ayah}
      </span>
      <span className="mt-1 line-clamp-4 leading-relaxed">{translation}</span>
    </Link>
  );
}
