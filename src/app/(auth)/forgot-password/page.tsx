import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { PageNotice } from "@/components/auth/PageNotice";

export const metadata: Metadata = { title: "Lupa kata sandi" };

export default async function ForgotPasswordPage({ searchParams }: PageProps<"/forgot-password">) {
  const { status } = await searchParams;

  return (
    <>
      <PageNotice status={status} />
      <ForgotPasswordForm />
    </>
  );
}
