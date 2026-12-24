import type { ReactNode } from "react";
import { MainNavigation } from "@/components/navigation/MainNavigation";

/** Kerangka semua halaman aplikasi. Setiap halaman tetap memanggil requireAccount() sendiri. */
export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <div className="reading-shell sm:pl-24 lg:pl-64">
      <a
        href="#konten"
        className="fixed top-2 left-2 z-30 -translate-y-20 rounded-button bg-action px-4 py-3 font-semibold text-on-action focus:translate-y-0"
      >
        Lewati navigasi
      </a>
      <MainNavigation />
      <main
        id="konten"
        className="relative isolate min-h-dvh overflow-x-clip px-5 pb-[calc(96px+env(safe-area-inset-bottom))] sm:px-8 sm:pb-12 lg:px-10"
      >
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
