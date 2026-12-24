"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FormAlert } from "@/components/ui/FormAlert";
import { tryAction } from "@/lib/tryAction";
import { setSaveHistory } from "./actions";

const POINTS = [
  "Kamu akan berbicara dengan program AI, bukan manusia. Ia tidak menggantikan orang tua, ustaz, atau konselor.",
  "Pertanyaanmu dan beberapa pesan sebelumnya dikirim ke layanan AI Claude milik Anthropic untuk dijawab. Nama dan emailmu tidak ikut dikirim.",
  "Jawabannya bisa keliru. Ayat dan hadis hanya kamu baca dari halaman BHAKTI yang sumbernya jelas.",
  "Percakapan tidak disimpan di BHAKTI, kecuali kamu menyalakannya sendiri.",
];

/** Penjelasan sekali di awal. Tidak ada pertanyaan yang dikirim sebelum disetujui. */
export function Welcome() {
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();
  return (
    <Card aria-labelledby="sebelum-mulai" className="mx-auto max-w-reading">
      <h2 id="sebelum-mulai" className="font-heading text-xl font-semibold">
        Sebelum mulai
      </h2>
      <ul className="mt-3 mb-5 list-disc space-y-2 pl-5 marker:text-link">
        {POINTS.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      {error && <FormAlert tone="error">{error}</FormAlert>}
      <Button
        className="mt-3"
        isLoading={isPending}
        onClick={() => startTransition(async () => setError((await tryAction(() => setSaveHistory(false))).error))}
      >
        Saya mengerti, mulai
      </Button>
    </Card>
  );
}
