import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EnvelopeCard } from "@/components/brand/EnvelopeCard";
import { SealedEnvelopeScene } from "@/components/brand/EnvelopeScene";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import { ConfirmAction } from "@/components/ui/ConfirmAction";
import { ExportActions } from "@/components/ui/ExportActions";
import { deleteCapsule } from "@/features/capsules/actions";
import { CapsuleEditor } from "@/features/capsules/CapsuleEditor";
import {
  CAPSULE_RECIPIENTS,
  describeWait,
  getCapsuleState,
  getCapsuleTitle,
  type Capsule,
} from "@/features/capsules/config";
import { getCapsule, getCapsuleBodies } from "@/features/capsules/data";
import { buildCapsuleText } from "@/features/capsules/export";
import { LockedCapsule } from "@/features/capsules/LockedCapsule";
import { LockNote } from "@/features/capsules/NewCapsuleCard";
import { requireAccount } from "@/features/profile/account";
import { formatDay, getToday } from "@/lib/dates";
import { isUuid } from "@/lib/ids";

export const metadata: Metadata = { title: "Kapsul Waktu" };

const BACK = { href: "/family/time-capsule", label: "Kapsul Waktu" };

export default async function CapsulePage({ params }: PageProps<"/family/time-capsule/[id]">) {
  const { profile, preferences } = await requireAccount();
  const { id } = await params;
  const capsule = isUuid(id) ? await getCapsule(id) : null;
  if (!capsule) notFound();

  const toDay = (time: string | null) => (time ? getToday(preferences.timezone, new Date(time)) : "");
  const today = getToday(preferences.timezone);
  const state = getCapsuleState(capsule, today);
  const isSealed = state === "locked" || state === "ready";
  const body = isSealed ? "" : ((await getCapsuleBodies(id)).get(id) ?? "");
  const remove = (
    <ConfirmAction
      label="Hapus kapsul"
      question={
        isSealed
          ? "Kapsul ini akan dihapus permanen, termasuk pesan yang belum sempat dibuka."
          : "Kapsul ini akan dihapus permanen."
      }
      confirmLabel="Hapus"
      action={deleteCapsule.bind(null, id)}
    />
  );

  if (state === "opened") {
    return (
      <>
        <PageHeader title="Kapsul terbuka" back={BACK} />
        <div className="page-split lg:items-start">
          <EnvelopeCard
            eyebrow={`Untuk ${CAPSULE_RECIPIENTS[capsule.recipient].label}`}
            title={getCapsuleTitle(capsule)}
            sender={profile.display_name}
            date={`Dikunci ${formatDay(toDay(capsule.locked_at))}, dibuka ${formatDay(toDay(capsule.opened_at))}`}
          >
            <p className="leading-relaxed break-words whitespace-pre-wrap">{body}</p>
          </EnvelopeCard>
          <Card aria-label="Simpan dan bagikan">
            <ExportActions
              title={getCapsuleTitle(capsule)}
              text={buildCapsuleText({ ...capsule, body }, profile.display_name)}
              downloadHref={`/api/capsules/export?id=${id}`}
            />
            <div className="mt-3 border-t border-line px-3 pt-2">{remove}</div>
          </Card>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title={isSealed ? "Kapsul terkunci" : "Draf kapsul"} isNarrow back={BACK} />
      <div className="mx-auto max-w-reading space-y-5">
        {isSealed ? (
          <>
            <SealedCard capsule={capsule} today={today} />
            <Card>
              <LockedCapsule id={id} isReady={state === "ready"} remind={capsule.remind} />
              {state === "locked" && <LockNote />}
              <div className="mt-3 border-t border-line pt-2">{remove}</div>
            </Card>
          </>
        ) : (
          <Card>
            <CapsuleEditor
              key={id}
              id={id}
              initial={{
                recipient: capsule.recipient,
                title: capsule.title,
                body,
                opens_on: capsule.opens_on ?? "",
                remind: capsule.remind,
              }}
              today={today}
            />
            <LockNote />
            <div className="mt-3 border-t border-line pt-2">{remove}</div>
          </Card>
        )}
      </div>
    </>
  );
}

function SealedCard({ capsule, today }: { capsule: Capsule; today: string }) {
  const opensOn = capsule.opens_on ?? today;
  return (
    <section className="overflow-hidden rounded-hero ring-1 ring-hero-border bg-linear-to-b from-scene-from to-scene-to px-5 pt-6 text-center text-on-hero shadow-card">
      <p className="text-on-hero-muted">Untuk {CAPSULE_RECIPIENTS[capsule.recipient].label}</p>
      <h2 className="mt-1 font-heading text-2xl leading-tight font-semibold text-balance break-words">
        {getCapsuleTitle(capsule)}
      </h2>
      <p className="mt-4 font-heading text-[1.75rem] leading-tight font-semibold text-gold">
        {describeWait(opensOn, today)}
      </p>
      <p className="mt-1 text-on-hero-muted">{formatDay(opensOn)}</p>
      <SealedEnvelopeScene className="mx-auto mt-3 w-full max-w-72 animate-fade-in" />
    </section>
  );
}
