import { HandHeart, HeartHandshake, Hourglass, Images, Mail, Presentation, UsersRound } from "lucide-react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, SectionTitle } from "@/components/ui/Card";
import { ConfirmAction } from "@/components/ui/ConfirmAction";
import { LinkRow } from "@/components/ui/LinkRow";
import { getCapsuleState } from "@/features/capsules/config";
import { getCapsules } from "@/features/capsules/data";
import { withdrawConsent } from "@/features/family/actions";
import { ChildAgeForm } from "@/features/family/ChildAgeForm";
import { ChildPermission } from "@/features/family/ChildPermission";
import { getChildPermissions, getMyChildren, getMyGuardianName, getSharedInitiatives } from "@/features/family/data";
import { GuardianApproval } from "@/features/family/GuardianApproval";
import { InitiativeItem } from "@/features/missions/InitiativeItem";
import { requireAccount } from "@/features/profile/account";
import { AvatarBadge } from "@/features/profile/AvatarBadge";
import { getAgeLabel, isGrownUp } from "@/features/profile/options";
import { getToday } from "@/lib/dates";

export const metadata: Metadata = { title: "Keluarga" };

export default async function FamilyPage() {
  const { profile } = await requireAccount();
  return (
    <>
      <PageHeader title="Keluarga" subtitle="Bertumbuh bersama, saling menguatkan." />
      <div className="space-y-7">
        <FamilyLinks />
        {isGrownUp(profile.age_group) ? <GuardianView /> : <ChildView />}
      </div>
    </>
  );
}

const LINKS = [
  {
    href: "/family/care",
    Icon: HeartHandshake,
    label: "Bhakti Care",
    description: "Pengingat, kunjungan, dan catatan untuk orang tua",
  },
  {
    href: "/family/room",
    Icon: UsersRound,
    label: "Ruang Keluarga",
    description: "Agenda, target, dan apresiasi bersama",
  },
  {
    href: "/family/letters",
    Icon: Mail,
    label: "Surat untuk Ayah & Ibu",
    description: "Tulis rasa syukur, cinta, dan doa",
  },
  {
    href: "/family/time-capsule",
    Icon: Hourglass,
    label: "Kapsul Waktu",
    description: "Pesan yang baru terbuka di masa depan",
  },
  {
    href: "/family/memories",
    Icon: Images,
    label: "Ruang Kenangan",
    description: "Foto, suara, dan cerita keluarga",
  },
  {
    href: "/family/classes",
    Icon: Presentation,
    label: "Kelas",
    description: "Belajar mendidik dan mendampingi keluarga",
  },
  {
    href: "/family/charity",
    Icon: HandHeart,
    label: "Sedekah",
    description: "Berbagi untuk para penghafal Al-Qur’an",
  },
];

async function FamilyLinks() {
  const [capsules, { preferences }] = await Promise.all([getCapsules(), requireAccount()]);
  const today = getToday(preferences.timezone);
  const readyCount = capsules.filter((capsule) => getCapsuleState(capsule, today) === "ready").length;
  return (
    <ul className="stagger grid gap-3 lg:grid-cols-2 [&>:last-child:nth-child(odd)]:lg:col-span-2">
      {LINKS.map((link) => (
        <li key={link.href}>
          <LinkRow
            {...link}
            description={
              link.href === "/family/time-capsule" && readyCount > 0
                ? `${readyCount} kapsul siap dibuka`
                : link.description
            }
          />
        </li>
      ))}
    </ul>
  );
}

async function ChildView() {
  const guardianName = await getMyGuardianName();
  return (
    <Card>
      <h2 className="font-heading text-lg font-semibold break-words">Kamu didampingi {guardianName}</h2>
      <p className="mt-2">Yang bisa dilihat walimu:</p>
      <ul className="mt-1 list-disc space-y-1 pl-5 marker:text-link">
        <li>Jumlah misi yang selesai hari ini.</li>
        <li>Jumlah hari aktifmu selama tujuh hari terakhir.</li>
        <li>Catatan kebaikan yang kamu pilih untuk dibagikan.</li>
      </ul>
      <p className="mt-3 text-muted">Judul misi dan catatan lainnya tetap pribadi.</p>
    </Card>
  );
}

async function GuardianView() {
  const children = await getMyChildren();
  const [shared, permissions] = await Promise.all([getSharedInitiatives(children), getChildPermissions(children)]);
  const names = new Map(children.map(({ child_id, child_name }) => [child_id, child_name]));

  return (
    <div className="page-split lg:items-start">
      <div className="space-y-7">
        <section aria-labelledby="anak">
          <SectionTitle id="anak" className="mb-4">
            Anak yang kamu dampingi
          </SectionTitle>
          {children.length === 0 ? (
            <p className="text-muted">
              Belum ada. Minta anak mendaftar di perangkatnya, lalu masukkan kode yang muncul.
            </p>
          ) : (
            <ul className="space-y-3">
              {children.map((child) => (
                <li key={child.child_id} className="rounded-card border border-line bg-surface p-4 shadow-card">
                  <div className="flex items-center gap-4">
                    <AvatarBadge avatar={child.avatar} />
                    <div className="min-w-0">
                      <p className="font-heading text-[1.0625rem] font-semibold break-words">{child.child_name}</p>
                      <p className="text-[0.9375rem] text-muted">{getAgeLabel(child.age_group)}</p>
                      <p className="text-[0.9375rem] text-muted">
                        {child.completed_today} misi selesai hari ini, {child.active_days} hari aktif minggu ini
                      </p>
                    </div>
                  </div>
                  <ChildAgeForm
                    key={child.age_group}
                    childId={child.child_id}
                    name={child.child_name}
                    current={child.age_group}
                  />
                  {child.age_group !== "adult" && (
                    <ChildPermission
                      childId={child.child_id}
                      name={child.child_name}
                      permission={child.age_group === "under_13" ? "media" : "ai"}
                      isAllowed={
                        permissions.get(child.child_id)?.[
                          child.age_group === "under_13" ? "allow_media" : "allow_ai"
                        ] ?? false
                      }
                    />
                  )}
                  <ConfirmAction
                    label="Cabut persetujuan"
                    question={`Akun ${child.child_name} langsung terkunci dan tidak lagi terhubung denganmu. Datanya tetap tersimpan sampai akunnya dihapus.`}
                    confirmLabel="Cabut"
                    action={withdrawConsent.bind(null, child.child_id)}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>

        {shared.length > 0 && (
          <section aria-labelledby="dibagikan">
            <SectionTitle id="dibagikan" className="mb-4">
              Kebaikan yang dibagikan
            </SectionTitle>
            <ul className="space-y-3">
              {shared.map((item) => (
                <InitiativeItem key={item.id} item={item} owner={names.get(item.user_id)} />
              ))}
            </ul>
          </section>
        )}
      </div>

      <Card aria-labelledby="hubungkan">
        <h2 id="hubungkan" className="mb-4 font-heading text-lg font-semibold">
          Setujui akun anak
        </h2>
        {/* Kunci berubah setelah anak bertambah, sehingga formulir siap untuk kode berikutnya. */}
        <GuardianApproval key={children.length} />
      </Card>
    </div>
  );
}
