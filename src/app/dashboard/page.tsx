import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ComingSoon } from "@/components/auth/ComingSoon";
import { hasCompletedOnboarding, requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Dashboard" };

/** SEMENTARA. Dashboard dibangun pada tahap berikutnya. */
export default async function DashboardPage() {
  const user = await requireUser();
  if (!hasCompletedOnboarding(user)) redirect("/onboarding");

  return <ComingSoon title="Dashboard" description="Dashboard BAKTI sedang disiapkan." />;
}
