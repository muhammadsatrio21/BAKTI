import { ChevronRight, CirclePlus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { HeroScene } from "@/components/brand/HeroScene";
import { SCENES } from "@/components/brand/scenes";
import { PageHeader } from "@/components/layout/PageHeader";
import { SectionTitle } from "@/components/ui/Card";
import { LinkRow } from "@/components/ui/LinkRow";
import { formatTime } from "@/features/care/agenda";
import { addDefaultReminder, setReminderActive } from "@/features/care/actions";
import { KINDS, REPEATS, getAvailableKinds, type Repeat } from "@/features/care/config";
import { getReminders } from "@/features/care/data";
import { ReminderToggle } from "@/features/care/ReminderToggle";
import { TOPICS, type TopicKey } from "@/features/doa/topics";
import { requireAccount } from "@/features/profile/account";

export const metadata: Metadata = { title: "Doa & Pengingat" };

type Row = {
  key: string;
  kind: "prayer" | "contact";
  title: string;
  at_time: string;
  repeats: Repeat;
  isOn: boolean;
  href?: string;
  action: (isOn: boolean) => Promise<{ error?: string }>;
};

export default async function DoaPage() {
  const { preferences } = await requireAccount();
  const isIslamic = preferences.content === "islamic";
  // Doa untuk orang tua yang wafat didahulukan jika itu keadaan pengguna.
  const topics: TopicKey[] =
    preferences.family_context === "passed"
      ? ["wafat", "orang-tua", "kesembuhan"]
      : ["orang-tua", "kesembuhan", "wafat"];
  const [featured, ...others] = topics;
  const kinds = (["prayer", "contact"] as const).filter((kind) => getAvailableKinds(preferences).includes(kind));
  const reminders = await getReminders();

  // Pengingat bawaan tampil mati sampai pengguna menyalakannya sendiri.
  const rows = kinds.flatMap((kind): Row[] => {
    const saved = reminders.filter((reminder) => reminder.kind === kind);
    if (saved.length === 0) {
      return [{ key: kind, kind, ...KINDS[kind].defaults, isOn: false, action: addDefaultReminder.bind(null, kind) }];
    }
    return saved.map(({ id, title, at_time, repeats, is_active }) => ({
      key: id,
      kind,
      title,
      at_time,
      repeats,
      isOn: is_active,
      href: `/family/care/reminders/${id}`,
      action: setReminderActive.bind(null, id),
    }));
  });

  return (
    <>
      <PageHeader title={isIslamic ? "Doa & Pengingat" : "Pengingat"} back={{ href: "/dashboard", label: "Beranda" }} />
      <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
        {isIslamic && (
          <div className="space-y-4">
            <HeroScene image={SCENES.prayer}>
              <h2 className="font-heading text-[1.375rem] leading-tight font-semibold text-balance @max-[250px]:text-lg @md:text-[1.875rem]">
                {TOPICS[featured].title}
              </h2>
              <Link
                href={`/doa/${featured}`}
                className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-button bg-gold px-5 whitespace-nowrap font-heading font-semibold text-on-gold transition-transform active:scale-[0.97]"
              >
                Baca doa
                <ChevronRight aria-hidden size={19} />
              </Link>
            </HeroScene>
            {others.map((topic) => (
              <LinkRow key={topic} href={`/doa/${topic}`} Icon={TOPICS[topic].Icon} label={TOPICS[topic].title} />
            ))}
          </div>
        )}

        <section aria-labelledby="pengingat">
          <SectionTitle id="pengingat" className="mb-4">
            {isIslamic ? "Pengingat" : "Pengingat harian"}
          </SectionTitle>
          <ul className="space-y-3">
            {rows.map(({ key, kind, title, at_time, repeats, isOn, href, action }) => {
              const { Icon } = KINDS[kind];
              return (
                <li
                  key={key}
                  className="flex flex-wrap items-center gap-4 rounded-card border border-line bg-surface py-3 pr-2 pl-4 shadow-card"
                >
                  <Icon aria-hidden size={28} strokeWidth={1.5} className="shrink-0 text-link" />
                  <span aria-hidden className="h-9 w-px shrink-0 bg-line" />
                  <div className="min-w-0 flex-1">
                    {href ? (
                      <Link
                        href={href}
                        className="flex min-h-11 items-center rounded-md leading-snug font-semibold break-words underline-offset-4 hover:underline"
                      >
                        {title}
                      </Link>
                    ) : (
                      <p className="flex min-h-11 items-center leading-snug font-semibold">{title}</p>
                    )}
                    <p className="text-[0.9375rem] text-muted tabular-nums">
                      {formatTime(at_time)}, {REPEATS[repeats].label.toLowerCase()}
                    </p>
                  </div>
                  <ReminderToggle label={title} isOn={isOn} action={action} />
                </li>
              );
            })}
          </ul>
          <Link
            href="/family/care/reminders/new"
            className="mt-4 flex min-h-13.5 items-center justify-center gap-2.5 rounded-button bg-primary-soft px-6 font-heading font-semibold text-link transition-colors hover:bg-sage/45"
          >
            <CirclePlus aria-hidden size={23} strokeWidth={1.8} />
            Tambah pengingat
          </Link>
          <p className="mt-4 text-sm text-muted">
            Pengingat yang menyala tampil di lonceng dan agenda BHAKTI. Supaya muncul juga di HP walau BHAKTI ditutup,
            nyalakan{" "}
            <Link href="/settings#notifikasi" className="font-semibold text-link underline underline-offset-2">
              notifikasi
            </Link>
            .
          </p>
        </section>
      </div>
    </>
  );
}
