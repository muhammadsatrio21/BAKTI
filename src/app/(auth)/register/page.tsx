import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { redirectIfSignedIn } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Daftar" };

export default async function RegisterPage() {
  await redirectIfSignedIn();
  return <RegisterForm />;
}
