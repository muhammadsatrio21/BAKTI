import type { Metadata } from "next";
import { SproutScene } from "@/components/brand/Illustrations";
import { LinkButton } from "@/components/ui/LinkButton";
import { OnboardingLayout } from "@/features/onboarding/OnboardingLayout";
import { AGE_CONFIG } from "@/features/personalization/config";
import { requireAccount } from "@/features/profile/account";

export const metadata: Metadata = { title: "Selamat datang" };

const MISSION_COUNT: Record<number, string> = { 2: "Dua", 3: "Tiga" };

export default async function OnboardingDonePage() {
  const { profile } = await requireAccount();
  return (
    <OnboardingLayout>
      <div className="text-center">
        <SproutScene level={1} className="mx-auto w-56 rounded-hero bg-primary-soft" />
        <h1 className="mt-8 font-heading text-[1.875rem] leading-tight font-semibold tracking-[-0.02em] break-words">
          Selamat datang, {profile.display_name}
        </h1>
        <p className="mt-2 text-[1.0625rem] text-muted">
          {MISSION_COUNT[AGE_CONFIG[profile.age_group].missionsPerDay]} misi kecil sudah menunggumu hari ini.
        </p>
        <LinkButton href="/dashboard" className="mt-8 w-full">
          Buka Beranda
        </LinkButton>
      </div>
    </OnboardingLayout>
  );
}
