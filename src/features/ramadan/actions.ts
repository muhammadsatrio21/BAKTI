"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { readPrayerSettings } from "@/features/prayer/view";
import { requireAccount, requireDatabase } from "@/features/profile/account";
import { isOption } from "@/features/profile/options";
import type { FormState } from "@/lib/auth/actions";
import { getDatabaseErrorMessage } from "@/lib/database/errors";
import { getToday, isDay } from "@/lib/dates";
import { collectErrors, readText } from "@/lib/forms";
import {
  ACTIVITIES,
  estimateRamadan,
  getReminderTimes,
  isStartValid,
  PAGES_MAX,
  PAGES_PER_LOG_MAX,
  SAHUR_LEADS,
} from "./config";

type ActionResult = { error?: string };

export async function saveRamadan(_previous: FormState, formData: FormData): Promise<FormState> {
  const { preferences } = await requireAccount();
  const settings = readPrayerSettings(preferences);
  const estimate = estimateRamadan(getToday(preferences.timezone));
  const startsOn = readText(formData, "starts_on");
  const days = readText(formData, "days");
  const pages = readText(formData, "pages_per_day").trim();
  const lead = readText(formData, "sahur_lead");
  const hasIftar = formData.get("iftar") === "on";

  const invalid = collectErrors({
    starts_on: isStartValid(startsOn, estimate) ? undefined : "Pilih tanggal 1 Ramadan.",
    days: days === "29" || days === "30" ? undefined : "Pilih 29 atau 30 hari.",
    pages_per_day:
      pages === "" || (/^\d{1,3}$/.test(pages) && Number(pages) >= 1 && Number(pages) <= PAGES_MAX)
        ? undefined
        : `Isi 1 sampai ${PAGES_MAX} halaman, atau kosongkan.`,
    sahur_lead: lead === "" || isOption(SAHUR_LEADS, lead) ? undefined : "Pilih waktu dari daftar.",
  });
  if (invalid) return invalid;
  if ((lead || hasIftar) && !settings) {
    return { status: "error", message: "Pilih kotamu dulu di Pengaturan supaya jam pengingat bisa dihitung." };
  }

  const times = settings && getReminderTimes(settings.city, settings.method, startsOn, Number(lead) || 30);
  const supabase = await requireDatabase();
  const { error } = await supabase.from("ramadan_goals").upsert(
    {
      hijri_year: estimate.year,
      starts_on: startsOn,
      days: Number(days),
      pages_per_day: pages ? Number(pages) : null,
      sahur_lead: lead ? Number(lead) : null,
      sahur_times: lead && times ? times.sahur : null,
      iftar_times: hasIftar && times ? times.iftar : null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,hijri_year" },
  );
  if (error) return { status: "error", message: getDatabaseErrorMessage(error) };
  revalidatePath("/", "layout");
  redirect("/worship/ramadan");
}

/** Mencatat kegiatan pada satu hari. Jumlah 0 menghapus catatannya. */
export async function setRamadanLog(year: number, day: string, kind: string, amount: number): Promise<ActionResult> {
  await requireAccount();
  const max = kind === "tilawah" ? PAGES_PER_LOG_MAX : 1;
  if (!Number.isInteger(year) || !isDay(day) || !isOption(ACTIVITIES, kind)) return { error: "Muat ulang halaman." };
  if (!Number.isInteger(amount) || amount < 0 || amount > max) return { error: `Isi 0 sampai ${max}.` };

  const supabase = await requireDatabase();
  const { error } = amount
    ? await supabase
        .from("ramadan_activity_logs")
        .upsert({ hijri_year: year, day, kind, amount }, { onConflict: "user_id,day,kind" })
    : await supabase.from("ramadan_activity_logs").delete().eq("day", day).eq("kind", kind);
  if (error) return { error: getDatabaseErrorMessage(error) };
  revalidatePath("/worship/ramadan");
  return {};
}
