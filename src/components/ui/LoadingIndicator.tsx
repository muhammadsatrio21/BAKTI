import { LoaderCircle } from "lucide-react";

export function LoadingIndicator({ size = 22 }: { size?: number }) {
  return <LoaderCircle aria-hidden size={size} className="spinner mx-auto animate-spin" />;
}
