import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { ActionButton } from "@/components/ui/ActionButton";
import { Card } from "@/components/ui/Card";
import { ConfirmAction } from "@/components/ui/ConfirmAction";
import { formatCode } from "@/features/family/consent";
import { getMyChildren } from "@/features/family/data";
import { addChild, cancelInvite, createInvite, leaveFamily, removeMember } from "@/features/family-room/actions";
import { RELATIONS } from "@/features/family-room/config";
import { getFamily, getFamilyCode, getMembers } from "@/features/family-room/data";
import { RelationSelect } from "@/features/family-room/RelationSelect";
import { RenameForm } from "@/features/family-room/RenameForm";
import { requireAccount } from "@/features/profile/account";
import { AvatarBadge } from "@/features/profile/AvatarBadge";
import { isGrownUp } from "@/features/profile/options";

export const metadata: Metadata = { title: "Anggota keluarga" };

export default async function FamilyMembersPage() {
  const [{ profile, preferences }, family] = await Promise.all([requireAccount(), getFamily()]);
  if (!family) redirect("/family/room");

  const isAdult = isGrownUp(profile.age_group);
  const [members, invite, children] = await Promise.all([
    getMembers(),
    getFamilyCode(),
    isAdult ? getMyChildren() : [],
  ]);
  const me = members.find(({ is_me }) => is_me);
  const isOwner = me?.is_owner ?? false;
  const outside = children.filter(({ child_id }) => !members.some(({ user_id }) => user_id === child_id));
  const hasMyChild = members.some(({ is_my_child }) => is_my_child);
  const expires =
    invite &&
    new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: preferences.timezone,
    }).format(new Date(invite.expires_at));

  return (
    <>
      <PageHeader title="Anggota" back={{ href: "/family/room", label: family.name }} />
      <div className="grid gap-5 lg:grid-cols-2 lg:items-start lg:gap-6 xl:gap-8">
        <div className="space-y-5">
          <ul className="space-y-3">
            {members.map((member) => (
              <li key={member.user_id} className="rounded-card border border-line bg-surface p-4 shadow-card">
                <div className="flex items-center gap-4">
                  <AvatarBadge avatar={member.avatar} />
                  <div className="min-w-0">
                    <p className="font-heading text-[1.0625rem] font-semibold break-words">
                      {member.name}
                      {member.is_me && " (kamu)"}
                    </p>
                    <p className="text-[0.9375rem] text-muted">
                      {RELATIONS[member.relation].label}
                      {member.is_owner && ", pengelola"}
                    </p>
                  </div>
                </div>
                {!member.is_me && (isOwner || member.is_my_child) && (
                  <div className="-mb-2">
                    <ConfirmAction
                      label="Keluarkan"
                      question={`${member.name} tidak lagi melihat ruang ini. Anak yang didampinginya dan apresiasi terkait ikut keluar dari ruang.`}
                      confirmLabel="Keluarkan"
                      action={removeMember.bind(null, member.user_id)}
                    />
                  </div>
                )}
              </li>
            ))}
          </ul>
          <Card aria-label="Pengaturan ruang" className="space-y-5">
            {me && <RelationSelect current={me.relation} />}
            {isOwner && <RenameForm id={family.id} name={family.name} />}
            <ConfirmAction
              label="Keluar dari ruang ini"
              question={
                members.length === 1
                  ? "Kamu anggota terakhir, jadi agenda dan target di ruang ini ikut terhapus."
                  : `Kamu tidak lagi melihat ruang ini, dan apresiasi untuk serta darimu terhapus.${hasMyChild ? " Anak yang kamu dampingi ikut keluar." : ""}${isOwner ? " Pengelolaan diteruskan ke orang dewasa yang paling lama bergabung." : ""}`
              }
              confirmLabel="Keluar"
              action={leaveFamily}
            />
          </Card>
        </div>

        <div className="space-y-5">
          {isOwner && (
            <Card aria-labelledby="undang">
              <h2 id="undang" className="font-heading text-lg font-semibold">
                Undang orang dewasa
              </h2>
              <p className="mt-1 mb-4 text-muted">
                Berikan kodenya langsung kepada keluarga yang kamu kenal. Satu kode untuk satu orang.
              </p>
              {invite ? (
                <div className="space-y-2">
                  <div className="rounded-input bg-surface-2 p-4 text-center">
                    <p className="font-heading text-[clamp(1.5rem,8vw,2rem)] font-bold tracking-[0.08em] select-all">
                      {formatCode(invite.code)}
                    </p>
                    <p className="mt-1 text-sm text-muted">Berlaku sampai {expires}</p>
                  </div>
                  <ConfirmAction
                    label="Batalkan kode"
                    question="Kode ini tidak bisa dipakai lagi. Kamu bisa membuat kode baru kapan saja."
                    confirmLabel="Batalkan"
                    action={cancelInvite}
                  />
                </div>
              ) : (
                <ActionButton action={createInvite} variant="primary">
                  Buat kode undangan
                </ActionButton>
              )}
            </Card>
          )}

          {isAdult && (
            <Card aria-labelledby="anak">
              <h2 id="anak" className="font-heading text-lg font-semibold">
                Tambahkan anakmu
              </h2>
              <p className="mt-1 text-muted">
                Hanya wali yang bisa memasukkan akun anak. Anggota lain melihat nama tampilan, avatar, dan yang ditulis
                anak di ruang ini.
              </p>
              {outside.length > 0 ? (
                <ul className="mt-4 space-y-3">
                  {outside.map(({ child_id, child_name }) => (
                    <li key={child_id}>
                      <ActionButton action={addChild.bind(null, child_id)}>Tambahkan {child_name}</ActionButton>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3">
                  {children.length
                    ? "Semua anak yang kamu dampingi sudah ada di sini."
                    : "Belum ada akun anak yang kamu dampingi."}
                </p>
              )}
            </Card>
          )}

          <Card aria-labelledby="privasi">
            <h2 id="privasi" className="font-heading text-lg font-semibold">
              Yang dilihat anggota
            </h2>
            <p className="mt-2">Nama tampilan, avatar, hubungan, agenda, target, dan apresiasi di ruang ini.</p>
            <p className="mt-2 text-muted">Jurnal, ibadah, kebiasaan, misi, dan pengingat pribadimu tidak terlihat.</p>
          </Card>
        </div>
      </div>
    </>
  );
}
