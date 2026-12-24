import type { NextRequest } from "next/server";
import { getCapsuleBodies, getCapsules } from "@/features/capsules/data";
import { buildCapsulesFile } from "@/features/capsules/export";
import { requireAccount } from "@/features/profile/account";
import { getToday } from "@/lib/dates";
import { createTextDownload } from "@/lib/download";

/** Mengunduh satu kapsul (?id=) atau semuanya. Isi kapsul yang masih terkunci tidak ikut. */
export async function GET(request: NextRequest) {
  const { profile, preferences } = await requireAccount();
  const id = request.nextUrl.searchParams.get("id");
  const [all, bodies] = await Promise.all([getCapsules(), getCapsuleBodies()]);
  const capsules = all
    .filter((capsule) => !id || capsule.id === id)
    .map((capsule) => ({ ...capsule, body: bodies.get(capsule.id) }));
  if (id && capsules.length === 0) return new Response("Kapsul tidak ditemukan.", { status: 404 });

  const today = getToday(preferences.timezone);
  return createTextDownload(buildCapsulesFile(capsules, profile.display_name, today), `kapsul-bhakti-${today}.txt`);
}
