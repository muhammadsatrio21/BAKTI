import type { ReactNode } from "react";

/** Membatasi lebar formulir agar input tidak melebar di layar besar. */
export function AuthFormContainer({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-[440px] animate-fade-in">{children}</div>;
}
