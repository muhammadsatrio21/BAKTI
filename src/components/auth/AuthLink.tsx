import Link from "next/link";
import type { ComponentProps } from "react";

/** Tautan teks dengan area sentuh minimal 44px. */
export function AuthLink({ className = "", ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      className={`inline-flex min-h-11 items-center rounded-md px-1 text-link underline-offset-4 hover:underline ${className}`}
    />
  );
}

/** Kalimat di bawah formulir, misalnya "Belum punya akun? Daftar". */
export function AuthFooter({ text, linkText, href }: { text: string; linkText: string; href: string }) {
  return (
    <p className="mt-4 text-center">
      {text}{" "}
      <AuthLink href={href} className="font-bold">
        {linkText}
      </AuthLink>
    </p>
  );
}
