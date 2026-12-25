export type Device = { id: string; endpoint: string; p256dh: string; auth: string; show_details: boolean };

export type Claimed = {
  reminder_id: string;
  /** Jam setempat pengguna, misalnya "2026-12-24T08:00:00". Untuk bukti pembayaran, waktu kirimnya dalam UTC. */
  occurs_at: string;
  kind: "medicine" | "checkup" | "contact" | "visit" | "prayer" | "habit" | "capsule" | "sahur" | "iftar" | "payment";
  title: string;
  devices: Device[] | null;
};

/**
 * Isi notifikasi. Layar kunci bisa dibaca siapa saja, jadi obat, kontrol, kunjungan, nama kebiasaan,
 * judul kapsul, dan nominal pembayaran tidak disebut kecuali pengguna memilih menampilkan judulnya.
 */
const DISCREET_TITLES: Record<Claimed["kind"], string> = {
  medicine: "Ada pengingat keluarga",
  checkup: "Ada pengingat keluarga",
  visit: "Ada pengingat keluarga",
  contact: "Waktunya menghubungi orang tua",
  prayer: "Waktunya mendoakan orang tua",
  habit: "Waktunya kebiasaan baikmu",
  capsule: "Kapsul waktumu siap dibuka",
  sahur: "Waktunya bersiap sahur",
  iftar: "Waktu berbuka sudah tiba",
  payment: "Ada bukti pembayaran baru",
};

const HOUR = 3600;

/** Lama layanan push menyimpan kiriman saat HP mati. Pengingat yang lewat satu jam tidak perlu muncul lagi. */
export const getTtlSeconds = (kind: Claimed["kind"]) => (kind === "payment" ? 24 * HOUR : HOUR);

export function buildMessage({ reminder_id, occurs_at, kind, title }: Claimed, showDetails: boolean) {
  const [day, time] = occurs_at.split("T");
  const clock = `Pukul ${time.slice(0, 5).replace(":", ".")}.`;

  function getTarget() {
    if (kind === "payment")
      return { body: "Cocokkan dulu dengan mutasi rekening. Ketuk untuk membuka antreannya.", url: "/api/payments/review" };
    if (kind === "capsule")
      return { body: "Pesan dari masa lalu sudah menunggumu.", url: `/family/time-capsule/${reminder_id}` };
    if (kind === "sahur" || kind === "iftar")
      return { body: `${clock} Mengikuti jadwal kota yang kamu pilih.`, url: "/worship/ramadan" };
    if (kind === "habit")
      return { body: `${clock} Ketuk untuk membuka daftar kebiasaan.`, url: `/missions/habits?tanggal=${day}` };
    return { body: `${clock} Ketuk untuk membuka agenda.`, url: `/family/care/agenda?jenis=semua&tanggal=${day}` };
  }

  return {
    title: (showDetails && title) || DISCREET_TITLES[kind],
    ...getTarget(),
    // Kiriman ulang dengan tag yang sama mengganti notifikasi lama, bukan menumpuk.
    tag: `${reminder_id}:${occurs_at}`,
  };
}
