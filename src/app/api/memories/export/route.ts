import type { NextRequest } from "next/server";
import { getAllMemories, getMemory } from "@/features/memories/data";
import { buildMemoriesFile } from "@/features/memories/export";
import { requireAccount } from "@/features/profile/account";
import { getToday } from "@/lib/dates";
import { createTextDownload } from "@/lib/download";
import { isUuid } from "@/lib/ids";

/** Mengunduh catatan satu kenangan (?id=) atau semuanya. RLS memastikan hanya milik pengguna sendiri. */
export async function GET(request: NextRequest) {
  const { preferences } = await requireAccount();
  const id = request.nextUrl.searchParams.get("id");
  const memories = id
    ? [isUuid(id) ? await getMemory(id) : null].filter((memory) => memory !== null)
    : await getAllMemories();
  if (id && memories.length === 0) return new Response("Kenangan tidak ditemukan.", { status: 404 });

  const today = getToday(preferences.timezone);
  return createTextDownload(buildMemoriesFile(memories, today), `kenangan-bhakti-${today}.txt`);
}
