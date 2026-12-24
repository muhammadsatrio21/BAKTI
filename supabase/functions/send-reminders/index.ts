/**
 * Mengirim notifikasi pengingat ke HP. Dipanggil penjadwal database (private.push_tick), bukan oleh aplikasi.
 * Isi notifikasi dienkripsi untuk perangkat tujuan, jadi Google dan Apple tidak bisa membacanya.
 */
import { createClient } from "npm:@supabase/supabase-js@2.121.0";
import { generateRequestDetails, generateVAPIDKeys } from "npm:web-push@4.0.0";
import { buildMessage, type Claimed, type Device } from "./message.ts";

type Claim = { public_key: string | null; private_key: string | null; messages: Claimed[] };
type Outcome = "sent" | "gone" | "retry";

// Alamat kontak yang diwajibkan layanan push.
const CONTACT = "https://bhakticare.vercel.app";
// Pengingat yang terlambat lebih dari satu jam (misalnya HP mati) tidak perlu muncul lagi.
const TTL_SECONDS = 3600;

const secretKeys = Deno.env.get("SUPABASE_SECRET_KEYS");
const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  (secretKeys && JSON.parse(secretKeys).default) || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false } },
);

async function send(device: Device, message: Claimed, claim: Claim): Promise<Outcome> {
  try {
    const request = generateRequestDetails(
      { endpoint: device.endpoint, keys: { p256dh: device.p256dh, auth: device.auth } },
      JSON.stringify(buildMessage(message, device.show_details)),
      {
        TTL: TTL_SECONDS,
        urgency: "high",
        vapidDetails: { subject: CONTACT, publicKey: claim.public_key!, privateKey: claim.private_key! },
      },
    );
    const response = await fetch(request.endpoint, {
      method: "POST",
      headers: request.headers as Record<string, string>,
      body: request.body,
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
    });
    await response.body?.cancel();
    if (response.ok) return "sent";
    // Izin dicabut atau aplikasi dihapus dari HP.
    if (response.status === 404 || response.status === 410) return "gone";
    console.error("Layanan push menolak", response.status);
    return "retry";
  } catch (error) {
    console.error("Gagal mengirim", error instanceof Error ? error.name : "tidak diketahui");
    return "retry";
  }
}

Deno.serve(async (request) => {
  const { data, error } = await supabase.rpc("push_claim", { p_secret: request.headers.get("x-push-secret") ?? "" });
  if (error) {
    const isForbidden = error.message === "push_forbidden";
    if (!isForbidden) console.error("Gagal mengambil kiriman", error.message);
    return new Response(null, { status: isForbidden ? 403 : 500 });
  }

  const claim = data as Claim;
  if (!claim.public_key) {
    const keys = generateVAPIDKeys();
    const { error: keyError } = await supabase.rpc("push_set_keys", {
      p_public_key: keys.publicKey,
      p_private_key: keys.privateKey,
    });
    return Response.json({ keysCreated: !keyError }, { status: keyError ? 500 : 200 });
  }

  const gone = new Set<string>();
  const results = await Promise.all(
    claim.messages.map(async (message) => {
      const outcomes = await Promise.all(
        (message.devices ?? []).map(async (device) => {
          const outcome = await send(device, message, claim);
          if (outcome === "gone") gone.add(device.id);
          return outcome;
        }),
      );
      return { message, isDone: !outcomes.includes("retry") };
    }),
  );
  const sent = results
    .filter(({ isDone }) => isDone)
    .map(({ message: { reminder_id, occurs_at } }) => ({ reminder_id, occurs_at }));

  const { error: finishError } = await supabase.rpc("push_finish", { p_sent: sent, p_gone: [...gone] });
  if (finishError) console.error("Gagal mencatat kiriman", finishError.message);
  return Response.json({ claimed: claim.messages.length, sent: sent.length, removedDevices: gone.size });
});
