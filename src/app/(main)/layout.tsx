import type { ReactNode } from "react";
import { MainNavigation } from "@/components/navigation/MainNavigation";
import { ToastProvider } from "@/components/ui/Toast";
import { ExperienceRoot } from "@/features/personalization/ExperienceRoot";

/** Kerangka semua halaman aplikasi. Setiap halaman tetap memanggil requireAccount() sendiri. */
export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <ExperienceRoot className="reading-shell md:pl-22 lg:pl-58 xl:pl-66">
      <a
        href="#konten"
        className="fixed top-2 left-2 z-30 -translate-y-20 rounded-button bg-action px-4 py-3 font-semibold text-on-action focus:translate-y-0"
      >
        Lewati navigasi
      </a>
      <MainNavigation />
      <main
        id="konten"
        className="relative isolate min-h-dvh overflow-x-clip px-(--gutter) pb-[calc(104px+env(safe-area-inset-bottom))] md:pb-14"
      >
        {/* Setiap halaman baru muncul perlahan. Elemen yang sudah tampil tidak dianimasikan ulang. */}
        <ToastProvider>
          <div className="mx-auto max-w-page *:animate-page-in">{children}</div>
        </ToastProvider>
      </main>
    </ExperienceRoot>
  );
}
