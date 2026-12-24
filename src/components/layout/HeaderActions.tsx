import { Bell } from "lucide-react";
import Link from "next/link";
import { getAgenda } from "@/features/care/agenda";
import { getLoggedIds, getReminders } from "@/features/care/data";
import { requireAccount } from "@/features/profile/account";
import { AvatarBadge } from "@/features/profile/AvatarBadge";
import { getToday } from "@/lib/dates";

/** Lonceng agenda dan avatar di kanan atas setiap halaman. */
export async function HeaderActions() {
  const { profile, preferences } = await requireAccount();
  const today = getToday(preferences.timezone);
  const [reminders, logged] = await Promise.all([getReminders(), getLoggedIds(today)]);
  const open = getAgenda(reminders, today).filter(({ id }) => !logged.has(id)).length;

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/family/care/agenda?jenis=semua"
        aria-label={open ? `Agenda hari ini, ${open} belum ditandai` : "Agenda hari ini"}
        className="relative grid size-11 place-items-center rounded-full text-link hover:bg-surface-2"
      >
        <Bell aria-hidden size={25} strokeWidth={1.7} />
        {open > 0 && (
          <span
            aria-hidden
            className="absolute top-0.5 right-0 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-xs font-bold text-on-gold tabular-nums"
          >
            {open}
          </span>
        )}
      </Link>
      <Link href="/profile" aria-label="Buka profil" className="rounded-full">
        <AvatarBadge avatar={profile.avatar} />
      </Link>
    </div>
  );
}
