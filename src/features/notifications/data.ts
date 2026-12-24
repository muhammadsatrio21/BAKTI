import "server-only";
import { requireDatabase } from "@/features/profile/account";

export type DeviceNotifications = {
  /** `null` jika pengirim notifikasi belum disiapkan di server. */
  publicKey: string | null;
  /** `null` jika notifikasi mati di perangkat ini. */
  saved: { show_details: boolean } | null;
};

/** Aturan RLS membatasi hasilnya pada perangkat yang sedang dipakai. */
export async function getDeviceNotifications(): Promise<DeviceNotifications> {
  const supabase = await requireDatabase();
  const [key, device] = await Promise.all([
    supabase.rpc("get_push_key"),
    supabase.from("push_subscriptions").select("show_details").maybeSingle<{ show_details: boolean }>(),
  ]);
  const error = key.error ?? device.error;
  if (error) throw new Error("Pengaturan notifikasi gagal dimuat", { cause: error });
  return { publicKey: key.data, saved: device.data };
}
