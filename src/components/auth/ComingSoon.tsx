import { BrandLogo } from "@/components/brand/BrandLogo";
import { Button } from "@/components/ui/Button";
import { logout } from "@/lib/auth/actions";

/** Halaman sementara untuk tujuan setelah login. Ganti saat fiturnya dibangun. */
export function ComingSoon({ title, description }: { title: string; description: string }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[440px] flex-col items-center justify-center px-6 py-10 text-center">
      <BrandLogo />
      <h1 className="mt-10 font-heading text-[30px] leading-tight font-semibold tracking-[-0.02em]">{title}</h1>
      <p className="mt-3 text-[17px] leading-relaxed text-muted">{description}</p>
      <form action={logout} className="mt-8 w-full">
        <Button type="submit" variant="secondary">
          Keluar
        </Button>
      </form>
    </main>
  );
}
