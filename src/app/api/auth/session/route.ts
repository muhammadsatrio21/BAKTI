import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { HOME_PATH, getSession } from "@/lib/auth/session";

/** Dipanggil splash screen untuk mengetahui halaman tujuan. Tidak mengirim data pengguna. */
export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  const hadSession = (await cookies()).getAll().some(({ name }) => /^sb-.+-auth-token(\.\d+)?$/.test(name));
  const session = await getSession();

  if (session.status === "unavailable") {
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers });
  }

  const destination =
    session.status === "signed-in"
      ? HOME_PATH
      : hadSession
        ? "/login?status=sesi-berakhir"
        : "/login";

  return NextResponse.json({ destination }, { headers });
}
