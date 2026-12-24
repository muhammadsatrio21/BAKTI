"use client";

import { useActionState, useState, useTransition, type FormEvent } from "react";
import type { FormState } from "@/lib/auth/actions";
import { tryFormAction } from "@/lib/tryAction";

type Values<Name extends string> = Record<Name, string>;
type Validators<Name extends string> = Record<Name, (value: string, all: Values<Name>) => string | undefined>;

type Options<Name extends string> = {
  action: (previous: FormState, formData: FormData) => Promise<FormState>;
  initialValues: Values<Name>;
  validators: Validators<Name>;
};

/**
 * Logika bersama semua formulir (autentikasi, onboarding, pengaturan, dan lainnya):
 * - kesalahan diperiksa saat kolom ditinggalkan, dan hilang begitu pengguna mengetik lagi;
 * - saat dikirim, kursor pindah ke kolom pertama yang bermasalah;
 * - isian tidak hilang ketika server mengembalikan kesalahan atau sinyal terputus.
 */
export function useAuthForm<Name extends string>({ action, initialValues, validators }: Options<Name>) {
  const [values, setValues] = useState(initialValues);
  // Kolom yang ada di sini sudah diperiksa di browser, jadi mengalahkan jawaban server yang lama.
  const [checked, setChecked] = useState<Partial<Record<Name, string | undefined>>>({});
  // Dipakai hanya jika formulir dikirim sebelum JavaScript selesai dimuat.
  const [initialState, formAction] = useActionState(action, { status: "idle" } satisfies FormState as FormState);
  const [answer, setAnswer] = useState<FormState>();
  const [isPending, startTransition] = useTransition();
  const state = answer ?? initialState;

  const getError = (name: Name) => (name in checked ? checked[name] : state.fieldErrors?.[name]);

  function setValue(name: Name, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
    setChecked((current) => ({ ...current, [name]: undefined }));
  }

  function handleBlur(name: Name) {
    // Kolom kosong yang hanya dilewati tidak langsung ditegur.
    if (!values[name]) return;
    setChecked((current) => ({ ...current, [name]: validators[name](values[name], values) }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending) return;

    const names = Object.keys(validators) as Name[];
    const errors = Object.fromEntries(names.map((name) => [name, validators[name](values[name], values)])) as Partial<
      Record<Name, string | undefined>
    >;
    const firstInvalid = names.find((name) => errors[name]);

    if (firstInvalid) {
      setChecked(errors);
      const field = event.currentTarget.elements.namedItem(firstInvalid);
      // Pilihan radio berupa kelompok, jadi kursor diarahkan ke pilihan pertama.
      const target = field instanceof RadioNodeList ? field[0] : field;
      if (target instanceof HTMLElement) target.focus();
      return;
    }

    setChecked({});
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const next = await tryFormAction(action)(state, formData);
      startTransition(() => setAnswer(next));
    });
  }

  return {
    values,
    state,
    isPending,
    /** Pasang pada <form>. */
    formProps: { action: formAction, onSubmit: handleSubmit, noValidate: true },
    /** Pasang pada input teks. */
    field: (name: Name) => ({
      name,
      value: values[name],
      error: getError(name),
      required: true,
      onChange: (event: { target: { value: string } }) => setValue(name, event.target.value),
      onBlur: () => handleBlur(name),
    }),
    /** Pasang pada checkbox. Nilai "on" berarti dicentang. */
    checkbox: (name: Name) => ({
      name,
      checked: values[name] === "on",
      error: getError(name),
      required: true,
      onChange: (event: { target: { checked: boolean } }) => setValue(name, event.target.checked ? "on" : ""),
    }),
  };
}
