import type { NextRequest } from "next/server";
import { getAllLetters, getLetter } from "@/features/letters/data";
import { buildLettersFile } from "@/features/letters/export";
import { requireAccount } from "@/features/profile/account";
import { getToday } from "@/lib/dates";
import { createTextDownload } from "@/lib/download";
import { isUuid } from "@/lib/ids";

/** Mengunduh satu surat (?id=) atau semuanya. RLS memastikan hanya milik pengguna sendiri. */
export async function GET(request: NextRequest) {
  const { profile, preferences } = await requireAccount();
  const id = request.nextUrl.searchParams.get("id");
  const letters = id
    ? [isUuid(id) ? await getLetter(id) : null].filter((letter) => letter !== null)
    : await getAllLetters();
  if (id && letters.length === 0) return new Response("Surat tidak ditemukan.", { status: 404 });

  const today = getToday(preferences.timezone);
  return createTextDownload(buildLettersFile(letters, profile.display_name, today), `surat-bhakti-${today}.txt`);
}
