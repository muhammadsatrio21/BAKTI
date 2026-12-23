import type { ReactNode } from "react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import { FormAlert } from "@/components/ui/FormAlert";
import { AuthBackground } from "./AuthBackground";
import { AuthBrandPanel } from "./AuthBrandPanel";
import { AuthFormContainer } from "./AuthFormContainer";

type AuthLayoutProps = { isDemo: boolean; children: ReactNode };

/** Kerangka halaman: satu kolom di mobile/tablet, dua panel di desktop. */
export function AuthLayout({ isDemo, children }: AuthLayoutProps) {
  return (
    <div className="lg:grid lg:grid-cols-[46fr_54fr]">
      <AuthBrandPanel />

      <main className="relative isolate flex min-h-dvh flex-col pr-[max(24px,env(safe-area-inset-right))] pb-[max(20px,env(safe-area-inset-bottom))] pl-[max(24px,env(safe-area-inset-left))]">
        <AuthBackground />

        <div className="pt-[calc(env(safe-area-inset-top)+clamp(48px,14dvh,132px))] pb-[clamp(24px,5dvh,52px)] text-center lg:hidden">
          <BrandLogo />
        </div>

        <div className="lg:flex lg:flex-1 lg:items-center lg:py-10">
          <AuthFormContainer>
            {isDemo && (
              <div className="mb-6">
                <FormAlert tone="notice">
                  <strong>Mode demo.</strong> Layanan akun belum terhubung, jadi kamu belum bisa masuk atau mendaftar.
                </FormAlert>
              </div>
            )}
            {children}
          </AuthFormContainer>
        </div>

        <div className="mt-auto pt-8 text-center lg:pt-0">
          <ThemeSwitcher />
        </div>
      </main>
    </div>
  );
}
