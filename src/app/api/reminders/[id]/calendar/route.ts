import { NextResponse } from "next/server";
import { getReminder } from "@/features/care/data";
import { buildCalendarFile } from "@/features/care/ics";
import { requireAccount } from "@/features/profile/account";

/** Mengunduh satu pengingat sebagai berkas kalender (.ics). RLS memastikan hanya pemiliknya yang bisa. */
export async function GET(_request: Request, { params }: RouteContext<"/api/reminders/[id]/calendar">) {
  await requireAccount();
  const { id } = await params;
  const reminder = /^[0-9a-f-]{36}$/i.test(id) ? await getReminder(id) : null;
  if (!reminder) return new NextResponse("Pengingat tidak ditemukan.", { status: 404 });

  return new NextResponse(buildCalendarFile(reminder), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="pengingat-bhakti.ics"',
      "Cache-Control": "no-store",
    },
  });
}
