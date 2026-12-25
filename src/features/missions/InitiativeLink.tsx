import { SquarePlus } from "lucide-react";
import { LinkRow } from "@/components/ui/LinkRow";

export function InitiativeLink() {
  return (
    <LinkRow
      href="/missions/initiative"
      Icon={SquarePlus}
      label="Bhakti Tanpa Disuruh"
      description="Catat kebaikanmu sendiri"
      tone="soft"
    />
  );
}
