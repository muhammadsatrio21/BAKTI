export function XpBadge({ xp }: { xp: number }) {
  return (
    <span className="shrink-0 rounded-full bg-gold px-2.5 py-0.5 text-[0.8125rem] leading-5 font-bold whitespace-nowrap text-on-gold">
      +{xp} XP
    </span>
  );
}
