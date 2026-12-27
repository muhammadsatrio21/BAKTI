import type { ReactNode } from "react";
import type { Poster } from "./config";
import { PosterViewer } from "./PosterViewer";

type ProgramCardProps = {
  posters: Poster[];
  isPriority: boolean;
  children: ReactNode;
};

/** Kartu besar Kelas dan Sedekah: poster utuh di panel lembut, penjelasannya di samping atau di bawahnya. */
export const ProgramCard = ({ posters, isPriority, children }: ProgramCardProps) => (
  <div className="grid overflow-hidden rounded-hero border border-line bg-surface shadow-card md:grid-cols-[minmax(0,44fr)_minmax(0,56fr)]">
    {posters.length > 0 && (
      <div className="flex flex-col justify-center bg-primary-soft p-3 pb-1 md:p-5 md:pb-3 xl:p-7 xl:pb-4">
        <PosterViewer posters={posters} layout="feature" isPriority={isPriority} />
      </div>
    )}
    <div className="flex min-w-0 flex-col p-4 sm:p-5 xl:p-7">{children}</div>
  </div>
);
