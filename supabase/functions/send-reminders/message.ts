export type Device = { id: string; endpoint: string; p256dh: string; auth: string; show_details: boolean };

export type Claimed = {
  reminder_id: string;
  /** Jam setempat pengguna, misalnya "2026-12-24T08:00:00". */
  occurs_at: string;
  kind: "medicine" | "checkup" | "contact" | "visit" | "prayer" | "habit";
  title: string;
  devices: Device[] | null;
};

/**
 * Isi notifikasi. Layar kunci bisa dibaca siapa saja, jadi obat, kontrol, kunjungan, dan nama kebiasaan
 * tidak disebut kecuali pengguna memilih menampilkan judulnya.
 */
const DISCREET_TITLES: Record<Claimed["kind"], string> = {
  medicine: "Ada pengingat keluarga",
  checkup: "Ada pengingat keluarga",
  visit: "Ada pengingat keluarga",
  contact: "Waktunya menghubungi orang tua",
  prayer: "Waktunya mendoakan orang tua",
  habit: "Waktunya kebiasaan baikmu",
};

export function buildMessage({ reminder_id, occurs_at, kind, title }: Claimed, showDetails: boolean) {
  const [day, time] = occurs_at.split("T");
  const isHabit = kind === "habit";
  return {
    title: showDetails ? title : DISCREET_TITLES[kind],
    body: `Pukul ${time.slice(0, 5).replace(":", ".")}. Ketuk untuk membuka ${isHabit ? "daftar kebiasaan" : "agenda"}.`,
    url: isHabit ? `/missions/habits?tanggal=${day}` : `/family/care/agenda?jenis=semua&tanggal=${day}`,
    // Kiriman ulang dengan tag yang sama mengganti notifikasi lama, bukan menumpuk.
    tag: `${reminder_id}:${occurs_at}`,
  };
}
