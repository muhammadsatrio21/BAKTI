import { Check } from "lucide-react";
import { AgeFigure } from "@/components/brand/AgeFigure";
import { FieldError } from "@/components/ui/FieldError";
import { AGE_GROUPS, type AgeGroup } from "@/features/profile/options";

type AgeGroupCardsProps = {
  value: string;
  error?: string;
  /** Kelompok yang bisa dipilih. Bawaannya semua. */
  groups?: AgeGroup[];
  onChange: (event: { target: { value: string } }) => void;
};

/** Pilihan kelompok usia bergambar, dipakai di pengaturan awal dan Pengaturan. */
export function AgeGroupCards({
  value,
  error,
  groups = Object.keys(AGE_GROUPS) as AgeGroup[],
  onChange,
}: AgeGroupCardsProps) {
  return (
    <fieldset className="@container min-w-0" aria-describedby={error ? "age_group-error" : undefined}>
      <legend className="sr-only">Kelompok usia</legend>
      <div className="stagger grid grid-cols-2 gap-3 @2xl:gap-5">
        {groups.map((group) => {
          const { label, range } = AGE_GROUPS[group];
          return (
            <label
              key={group}
              className="group card-link relative flex cursor-pointer flex-col items-center gap-2 rounded-card border-[1.5px] border-line bg-surface p-3 pb-4 text-center shadow-card has-checked:border-action has-checked:bg-primary-soft has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-action @2xl:flex-row @2xl:gap-5 @2xl:p-4 @2xl:text-left"
            >
              <input
                type="radio"
                name="age_group"
                value={group}
                checked={value === group}
                onChange={onChange}
                className="peer sr-only"
              />
              <AgeFigure
                group={group}
                className="w-full max-w-28 rounded-b-lg @2xl:w-36 @2xl:max-w-none @2xl:shrink-0"
              />
              <span className="min-w-0">
                <span className="block font-heading text-[1.0625rem] leading-tight font-semibold @2xl:text-[1.375rem]">
                  {label}
                </span>
                <span className="mt-1.5 inline-block rounded-full bg-surface-2 px-2.5 py-0.5 text-sm whitespace-nowrap @2xl:px-3.5 @2xl:py-1 @2xl:text-base">
                  {range}
                </span>
              </span>
              <span
                aria-hidden
                className="absolute top-2.5 right-2.5 grid size-7 scale-50 place-items-center rounded-full bg-action text-on-action opacity-0 transition-[opacity,scale] duration-200 ease-(--ease-calm) peer-checked:scale-100 peer-checked:opacity-100"
              >
                <Check size={17} strokeWidth={3} />
              </span>
            </label>
          );
        })}
      </div>
      <FieldError id="age_group-error" message={error} />
    </fieldset>
  );
}
