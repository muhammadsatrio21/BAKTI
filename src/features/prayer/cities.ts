export type Timezone = "Asia/Jakarta" | "Asia/Makassar" | "Asia/Jayapura";
export type City = { id: string; name: string; latitude: number; longitude: number; timezone: Timezone };

const WIB = "Asia/Jakarta";
const WITA = "Asia/Makassar";
const WIT = "Asia/Jayapura";

export const TIMEZONE_LABELS: Record<Timezone, string> = { [WIB]: "WIB", [WITA]: "WITA", [WIT]: "WIT" };

/** Titik pusat kota, cukup teliti untuk jadwal salat. Tambahkan kota baru di sini. */
const LIST: [id: string, name: string, latitude: number, longitude: number, timezone: Timezone][] = [
  ["ambon", "Ambon", -3.6954, 128.1814, WIT],
  ["balikpapan", "Balikpapan", -1.2379, 116.8529, WITA],
  ["banda-aceh", "Banda Aceh", 5.5483, 95.3238, WIB],
  ["bandar-lampung", "Bandar Lampung", -5.3971, 105.2668, WIB],
  ["bandung", "Bandung", -6.9175, 107.6191, WIB],
  ["banjarmasin", "Banjarmasin", -3.3186, 114.5944, WITA],
  ["batam", "Batam", 1.1301, 104.0529, WIB],
  ["bekasi", "Bekasi", -6.2383, 106.9756, WIB],
  ["bengkulu", "Bengkulu", -3.7928, 102.2608, WIB],
  ["bogor", "Bogor", -6.595, 106.8166, WIB],
  ["cirebon", "Cirebon", -6.732, 108.5523, WIB],
  ["denpasar", "Denpasar", -8.6705, 115.2126, WITA],
  ["depok", "Depok", -6.4025, 106.7942, WIB],
  ["gorontalo", "Gorontalo", 0.5435, 123.0568, WITA],
  ["jakarta", "Jakarta", -6.1754, 106.8272, WIB],
  ["jambi", "Jambi", -1.6101, 103.6131, WIB],
  ["jayapura", "Jayapura", -2.5337, 140.7181, WIT],
  ["jember", "Jember", -8.1724, 113.7003, WIB],
  ["kediri", "Kediri", -7.8166, 112.0119, WIB],
  ["kendari", "Kendari", -3.9985, 122.513, WITA],
  ["kupang", "Kupang", -10.1772, 123.607, WITA],
  ["makassar", "Makassar", -5.1477, 119.4327, WITA],
  ["malang", "Malang", -7.9666, 112.6326, WIB],
  ["manado", "Manado", 1.4748, 124.8421, WITA],
  ["manokwari", "Manokwari", -0.8615, 134.062, WIT],
  ["mataram", "Mataram", -8.5833, 116.1167, WITA],
  ["medan", "Medan", 3.5952, 98.6722, WIB],
  ["padang", "Padang", -0.9471, 100.4172, WIB],
  ["palangka-raya", "Palangka Raya", -2.2136, 113.9108, WIB],
  ["palembang", "Palembang", -2.9761, 104.7754, WIB],
  ["palu", "Palu", -0.9003, 119.878, WITA],
  ["pangkalpinang", "Pangkalpinang", -2.1316, 106.1169, WIB],
  ["pekanbaru", "Pekanbaru", 0.5071, 101.4478, WIB],
  ["pontianak", "Pontianak", -0.0263, 109.3425, WIB],
  ["samarinda", "Samarinda", -0.5022, 117.1536, WITA],
  ["semarang", "Semarang", -6.9667, 110.4167, WIB],
  ["serang", "Serang", -6.1201, 106.1503, WIB],
  ["sorong", "Sorong", -0.8762, 131.2558, WIT],
  ["surabaya", "Surabaya", -7.2575, 112.7521, WIB],
  ["surakarta", "Surakarta", -7.5666, 110.8167, WIB],
  ["tangerang", "Tangerang", -6.1783, 106.6319, WIB],
  ["tasikmalaya", "Tasikmalaya", -7.3274, 108.2207, WIB],
  ["ternate", "Ternate", 0.7893, 127.3754, WIT],
  ["yogyakarta", "Yogyakarta", -7.7956, 110.3695, WIB],
];

export const CITIES: City[] = LIST.map(([id, name, latitude, longitude, timezone]) => ({
  id,
  name,
  latitude,
  longitude,
  timezone,
}));

export const findCity = (id: string | null | undefined) => CITIES.find((city) => city.id === id);
