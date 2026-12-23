import type { ReactNode } from "react";
import { AuthBackground } from "@/components/auth/AuthBackground";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { logout } from "@/lib/auth/actions";

type OnboardingLayoutProps = { children: ReactNode; step?: number; totalSteps?: number };

export function OnboardingLayout({ children, step, totalSteps = 3 }: OnboardingLayoutProps) {
  return (
    <main className="relative isolate flex min-h-dvh flex-col px-6 pb-[max(24px,env(safe-area-inset-bottom))]">
      <div className="lg:[&>div]:block">
        <AuthBackground />
      </div>
      <div className="pt-[calc(env(safe-area-inset-top)+clamp(56px,13dvh,116px))] pb-8 text-center">
        <BrandLogo />
      </div>
      <div className="mx-auto w-full max-w-[480px] animate-fade-in">
        {step && (
          <div className="mb-7">
            <p className="mb-2 text-sm font-semibold text-muted">
              Langkah {step} dari {totalSteps}
            </p>
            <ProgressBar percent={(step / totalSteps) * 100} label="Kemajuan pengaturan awal" className="h-2" />
          </div>
        )}
        {children}
      </div>
      <div className="mt-auto flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-10">
        <ThemeSwitcher />
        <form action={logout}>
          <button className="min-h-11 rounded-md px-2 font-semibold text-link underline-offset-4 hover:underline">Keluar</button>
        </form>
      </div>
    </main>
  );
}
