import { CalendarCheck } from "lucide-react";
import { LinkRow } from "@/components/ui/LinkRow";
import { CHALLENGE_LENGTH, getChallenge } from "./data";

/** Tautan ke 30 Hari Berbakti beserta kemajuannya. */
export async function ChallengeLink() {
  const challenge = await getChallenge();
  const done = challenge?.days.filter(({ done_on }) => done_on !== null).length ?? 0;
  const description = !challenge
    ? "Satu kebaikan kecil setiap hari"
    : challenge.isCompleted
      ? "Tantangan selesai"
      : `${done} dari ${CHALLENGE_LENGTH} hari selesai`;
  return <LinkRow href="/missions/30-hari" Icon={CalendarCheck} label="30 Hari Berbakti" description={description} />;
}
