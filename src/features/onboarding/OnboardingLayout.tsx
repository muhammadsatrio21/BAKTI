import type { ReactNode } from "react";
import { AuthBackground } from "@/components/auth/AuthBackground";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { HillsScene } from "@/components/brand/HillsScene";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { logout } from "@/lib/auth/actions";

type OnboardingLayoutProps = {
  children: ReactNode;
  step?: number;
  totalSteps?: number;
  /** Lebih lebar dengan pemandangan di bawahnya, untuk pilihan usia. */
  isWide?: boolean;
};

export function OnboardingLayout({ children, step, totalSteps = 4, isWide = false }: OnboardingLayoutProps) {
  return (
    <main className="relative isolate flex min-h-dvh flex-col px-6 pb-[max(24px,env(safe-area-inset-bottom))]">
      <div className="lg:[&>div]:block">
        <AuthBackground />
      </div>
      <div
        className={`pb-8 text-center ${
          isWide
            ? "pt-[calc(env(safe-area-inset-top)+clamp(32px,6dvh,64px))]"
            : "pt-[calc(env(safe-area-inset-top)+clamp(56px,13dvh,116px))]"
        }`}
      >
        <BrandLogo size={isWide ? "lg" : "md"} />
      </div>
      <div className={`mx-auto w-full animate-fade-in ${isWide ? "max-w-[52rem]" : "max-w-[480px]"}`}>
        {step && (
          <div className="mx-auto mb-7 max-w-[480px]">
            <p className="mb-2 text-sm font-semibold text-muted">
              Langkah {step} dari {totalSteps}
            </p>
            <ProgressBar percent={(step / totalSteps) * 100} label="Kemajuan pengaturan awal" className="h-2" />
          </div>
        )}
        {children}
      </div>
      {isWide && <HillsScene className="absolute inset-x-0 bottom-0 -z-10 h-32 md:h-52" />}
      <div className="mt-auto flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-10">
        <ThemeSwitcher />
        <form action={logout}>
          <button className="min-h-11 rounded-md px-2 font-semibold text-link underline-offset-4 hover:underline">
            Keluar
          </button>
        </form>
      </div>
    </main>
  );
}
