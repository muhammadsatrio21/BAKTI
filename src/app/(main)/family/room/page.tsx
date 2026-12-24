import { CalendarDays, Heart, UsersRound } from "lucide-react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, SectionTitle } from "@/components/ui/Card";
import { ConfirmAction } from "@/components/ui/ConfirmAction";
import { Expandable } from "@/components/ui/Expandable";
import { LinkRow } from "@/components/ui/LinkRow";
import { deleteAppreciation } from "@/features/family-room/actions";
import { ActivityCard } from "@/features/family-room/ActivityCard";
import { AppreciationForm } from "@/features/family-room/AppreciationForm";
import { getActivities, getAppreciations, getFamily, getGoals, getMembers } from "@/features/family-room/data";
import { GoalCard, GoalForm } from "@/features/family-room/Goals";
import { CreateFamilyForm, JoinFamilyForm } from "@/features/family-room/StartForms";
import { requireAccount } from "@/features/profile/account";
import { isGrownUp } from "@/features/profile/options";
import { formatWeekdayLong, getToday } from "@/lib/dates";

export const metadata: Metadata = { title: "Ruang Keluarga" };

const BACK = { href: "/family", label: "Keluarga" };

export default async function FamilyRoomPage() {
  const [{ user, profile, preferences }, family] = await Promise.all([requireAccount(), getFamily()]);
  const isAdult = isGrownUp(profile.age_group);
  if (!family) return isAdult ? <StartView /> : <ChildWaiting />;

  const today = getToday(preferences.timezone);
  const [members, activities, goals, appreciations] = await Promise.all([
    getMembers(),
    getActivities({ from: today, limit: 3 }),
    getGoals(),
    getAppreciations(),
  ]);
  const others = members.filter(({ is_me }) => !is_me).map(({ user_id, name }) => ({ id: user_id, name }));
  const byId = new Map(members.map((member) => [member.user_id, member]));
  const nameOf = (id: string) => (id === user.id ? "Kamu" : (byId.get(id)?.name ?? "Anggota"));

  return (
    <>
      <PageHeader title={family.name} subtitle="Agenda, target, dan apresiasi bersama." back={BACK} />
      <div className="page-split lg:items-start">
        <div className="space-y-7">
          <section aria-labelledby="agenda">
            <SectionTitle id="agenda" className="mb-4">
              Agenda terdekat
            </SectionTitle>
            {activities.length > 0 && (
              <ul className="mb-3 space-y-3">
                {activities.map((activity) => (
                  <ActivityCard
                    key={activity.id}
                    activity={activity}
                    dayLabel={activity.day === today ? "Hari ini" : formatWeekdayLong(activity.day)}
                    canMark={activity.day === today}
                    canEdit={isAdult || activity.created_by === user.id}
                  />
                ))}
              </ul>
            )}
            <LinkRow
              href="/family/room/agenda"
              Icon={CalendarDays}
              label="Kalender keluarga"
              description={
                activities.length ? "Lihat semua atau tambah agenda" : "Belum ada agenda. Tambahkan yang pertama."
              }
            />
          </section>

          <section aria-labelledby="target">
            <SectionTitle id="target" className="mb-1">
              Target bersama
            </SectionTitle>
            <p className="mb-4 text-muted">Dihitung bersama, tanpa mencatat siapa yang paling banyak.</p>
            {goals.length > 0 && (
              <ul className="mb-3 space-y-3">
                {goals.map((goal) => (
                  <GoalCard key={goal.id} goal={goal} canDelete={isAdult || goal.created_by === user.id} />
                ))}
              </ul>
            )}
            {/* Kunci berubah setelah target bertambah, sehingga formulirnya tertutup lagi. */}
            <Expandable key={goals.length} label="Tambah target">
              <GoalForm />
            </Expandable>
          </section>
        </div>

        <div className="space-y-7">
          <LinkRow
            href="/family/room/members"
            Icon={UsersRound}
            label={`${members.length} anggota`}
            description={isAdult ? "Undang, atur, atau keluar" : "Lihat siapa saja di ruang ini"}
          />
          <section aria-labelledby="apresiasi">
            <SectionTitle id="apresiasi" className="mb-4">
              Apresiasi
            </SectionTitle>
            {others.length > 0 ? (
              <Expandable key={appreciations[0]?.id ?? "kosong"} label="Beri apresiasi">
                <AppreciationForm members={others} />
              </Expandable>
            ) : (
              <p className="text-muted">Undang anggota lain dulu untuk saling memberi apresiasi.</p>
            )}
            {appreciations.length > 0 && (
              <ul className="mt-3 space-y-3">
                {appreciations.map(({ id, user_id, recipient_id, message }) => (
                  <li key={id} className="rounded-card border border-line bg-surface p-4 shadow-card">
                    <p className="flex items-start gap-2 text-[0.9375rem] text-muted">
                      <Heart aria-hidden size={18} className="mt-0.5 shrink-0 text-link" />
                      <span className="min-w-0 break-words">
                        {nameOf(user_id)} untuk {nameOf(recipient_id).replace("Kamu", "kamu")}
                      </span>
                    </p>
                    <p className="mt-1.5 break-words whitespace-pre-line">{message}</p>
                    {(user_id === user.id || recipient_id === user.id || byId.get(recipient_id)?.is_my_child) && (
                      <div className="-mb-2">
                        <ConfirmAction
                          label="Hapus"
                          question="Apresiasi ini akan dihapus untuk semua anggota."
                          confirmLabel="Hapus"
                          action={deleteAppreciation.bind(null, id)}
                        />
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}

function StartView() {
  return (
    <>
      <PageHeader title="Ruang Keluarga" subtitle="Tempat merencanakan dan saling mendukung." back={BACK} />
      <div className="grid gap-5 lg:grid-cols-2 lg:items-start lg:gap-6 xl:gap-8">
        <Card aria-labelledby="buat">
          <h2 id="buat" className="font-heading text-lg font-semibold">
            Buat ruang baru
          </h2>
          <p className="mt-1 mb-4 text-muted">Setelah itu, kamu bisa mengundang keluarga dan menambahkan anakmu.</p>
          <CreateFamilyForm />
        </Card>
        <Card aria-labelledby="gabung">
          <h2 id="gabung" className="font-heading text-lg font-semibold">
            Punya kode undangan?
          </h2>
          <p className="mt-1 mb-4 text-muted">Minta kodenya kepada keluarga yang sudah membuat ruang.</p>
          <JoinFamilyForm />
        </Card>
      </div>
    </>
  );
}

function ChildWaiting() {
  return (
    <>
      <PageHeader isNarrow title="Ruang Keluarga" back={BACK} />
      <Card className="mx-auto max-w-reading">
        <h2 className="font-heading text-lg font-semibold">Ajak walimu</h2>
        <p className="mt-2">
          Walimu bisa menambahkanmu dari akunnya. Caranya: buka Keluarga, lalu Ruang Keluarga, lalu Anggota.
        </p>
        <p className="mt-2 text-muted">Setelah itu, agenda dan apresiasi keluargamu muncul di sini.</p>
      </Card>
    </>
  );
}
