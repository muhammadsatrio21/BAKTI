import { AuthLayout } from "@/components/auth/AuthLayout";
import { isAuthConfigured } from "@/lib/auth/config";

export default function AuthRoutesLayout({ children }: { children: React.ReactNode }) {
  return <AuthLayout isDemo={!isAuthConfigured()}>{children}</AuthLayout>;
}
