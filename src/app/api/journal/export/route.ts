import { NextResponse } from "next/server";
import { getAllJournals } from "@/features/journal/data";
import { buildJournalText } from "@/features/journal/export";
import { requireAccount } from "@/features/profile/account";
import { getToday } from "@/lib/dates";

/** Mengunduh semua jurnal sebagai berkas teks. RLS memastikan hanya milik pengguna sendiri. */
export async function GET() {
  const { preferences } = await requireAccount();
  const today = getToday(preferences.timezone);
  // Tanda \uFEFF di awal membuat Notepad membaca hurufnya dengan benar.
  return new NextResponse(`\uFEFF${buildJournalText(await getAllJournals(), today)}`, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="jurnal-bhakti-${today}.txt"`,
      "Cache-Control": "no-store",
    },
  });
}
