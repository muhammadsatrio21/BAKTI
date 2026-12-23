import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";
import { PageNotice } from "@/components/auth/PageNotice";
import { redirectIfSignedIn } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Masuk" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  await redirectIfSignedIn();
  const { status } = await searchParams;

  return (
    <>
      <PageNotice status={status} />
      <LoginForm />
    </>
  );
}
