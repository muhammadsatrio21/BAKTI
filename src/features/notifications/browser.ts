/** Hal-hal yang hanya bisa diperiksa dan dilakukan di browser pengguna. */

export type DeviceState = "ready" | "subscribed" | "blocked" | "needs-install" | "unsupported";

const isApplePhone = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes("Mac") && navigator.maxTouchPoints > 1);

export async function readDeviceState(): Promise<DeviceState> {
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
    // iPhone hanya membuka notifikasi untuk aplikasi yang dipasang di layar utama.
    const isInstalled = window.matchMedia("(display-mode: standalone)").matches;
    return isApplePhone() && !isInstalled ? "needs-install" : "unsupported";
  }
  if (Notification.permission === "denied") return "blocked";
  if (Notification.permission !== "granted") return "ready";
  const registration = await navigator.serviceWorker.getRegistration("/");
  return (await registration?.pushManager.getSubscription()) ? "subscribed" : "ready";
}

export type PushDevice = { endpoint: string; p256dh: string; auth: string };

/** Meminta izin lalu mendaftarkan perangkat. `null` jika pengguna tidak mengizinkan. */
export async function subscribe(publicKey: string): Promise<PushDevice | null> {
  // Harus paling awal: Safari hanya menampilkan permintaan izin langsung setelah ketukan.
  if ((await Notification.requestPermission()) !== "granted") return null;

  await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
  const { pushManager } = await navigator.serviceWorker.ready;
  // Pendaftaran lama bisa milik akun sebelumnya di HP ini, jadi selalu dibuat baru.
  await (await pushManager.getSubscription())?.unsubscribe();
  const { endpoint, keys } = (
    await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: publicKey })
  ).toJSON();
  if (!endpoint || !keys) throw new Error("Pendaftaran push tidak lengkap");
  return { endpoint, p256dh: keys.p256dh, auth: keys.auth };
}

export async function unsubscribe() {
  const registration = await navigator.serviceWorker.getRegistration("/");
  await (await registration?.pushManager.getSubscription())?.unsubscribe();
}

/** Contoh notifikasi, supaya pengguna langsung tahu apakah pengaturan HP-nya mengizinkan. */
export async function showSample() {
  const registration = await navigator.serviceWorker.ready;
  await registration.showNotification("Notifikasi BHAKTI menyala", {
    body: "Pengingatmu akan muncul seperti ini.",
    icon: "/assets/brand/app-icon-192.png",
    lang: "id",
    tag: "contoh",
  });
}
