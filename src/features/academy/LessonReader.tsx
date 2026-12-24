"use client";

import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useRef, useState, useTransition, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { LinkButton } from "@/components/ui/LinkButton";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { tryAction } from "@/lib/tryAction";
import { saveLessonStep } from "./actions";

type LessonReaderProps = {
  lessonId: string;
  steps: { title: string; content: ReactNode }[];
  /** Langkah terakhir yang tersimpan, dimulai dari 1. */
  initialStep: number;
};

export function LessonReader({ lessonId, steps, initialStep }: LessonReaderProps) {
  const [step, setStep] = useState(initialStep);
  const [isFinished, setIsFinished] = useState(false);
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();
  const heading = useRef<HTMLHeadingElement>(null);
  const isLast = step === steps.length;

  function show(next: number) {
    setStep(next);
    // Pembaca layar dan posisi gulir mengikuti langkah baru.
    requestAnimationFrame(() => heading.current?.focus());
  }

  function advance() {
    const next = isLast ? step : step + 1;
    startTransition(async () => {
      const result = await tryAction(() => saveLessonStep(lessonId, next, isLast));
      setError(result.error);
      if (result.error) return;
      if (isLast) setIsFinished(true);
      else show(next);
    });
  }

  if (isFinished) {
    return (
      <div className="space-y-5">
        <FormAlert tone="success">Pelajaran selesai. Semoga ada satu hal yang bisa kamu coba hari ini.</FormAlert>
        <LinkButton href="/academy" className="w-full">
          Pilih pelajaran lain
        </LinkButton>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <ProgressBar percent={Math.round((step / steps.length) * 100)} label="Kemajuan pelajaran" className="flex-1" />
        <span className="text-[0.9375rem] text-muted tabular-nums">
          {step} dari {steps.length}
        </span>
      </div>
      <section className="rounded-card border border-line bg-surface p-5 shadow-card sm:p-6">
        <h2 ref={heading} tabIndex={-1} className="font-heading text-[1.375rem] leading-tight font-semibold outline-none">
          {steps[step - 1].title}
        </h2>
        <div className="mt-3 space-y-4 text-[1.0625rem] leading-relaxed">{steps[step - 1].content}</div>
      </section>
      {error && <FormAlert tone="error">{error}</FormAlert>}
      <div className={step > 1 ? "grid grid-cols-[auto_1fr] gap-2.5" : ""}>
        {step > 1 && (
          <Button variant="secondary" onClick={() => show(step - 1)} disabled={isPending} aria-label="Langkah sebelumnya">
            <ArrowLeft aria-hidden size={20} />
          </Button>
        )}
        <Button onClick={advance} isLoading={isPending} loadingText="Menyimpan">
          {isLast ? "Selesaikan pelajaran" : "Lanjut"}
          {isLast ? <Check aria-hidden size={20} /> : <ArrowRight aria-hidden size={20} />}
        </Button>
      </div>
    </div>
  );
}
