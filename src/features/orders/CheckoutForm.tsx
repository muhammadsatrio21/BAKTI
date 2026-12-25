"use client";

import { ChevronRight, Info, Landmark, QrCode } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useRef, useState, useTransition, type SubmitEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FormAlert } from "@/components/ui/FormAlert";
import { RadioCards } from "@/components/ui/RadioCards";
import { TextInput } from "@/components/ui/TextInput";
import { formatRupiah, type ProgramKind, type ProgramOption } from "@/features/programs/config";
import { ProductImage } from "@/features/programs/ProductImage";
import { tryAction } from "@/lib/tryAction";
import { saveOrder } from "./actions";
import {
  DEDICATIONS,
  getDedicationLabel,
  METHODS,
  NAME_MAX,
  validateDedication,
  type Dedication,
  type OrderInput,
  type PaymentMethod,
} from "./config";
import { OrderSummary, SummaryRow } from "./OrderSummary";
import { QuantitySelector } from "./QuantitySelector";
import { SimulationNotice } from "./SimulationNotice";

type CheckoutFormProps = {
  /** Membedakan pengisian tiap akun dan program, supaya nama yang diniatkan tidak terbawa ke akun lain. */
  draftKey: string;
  kind: ProgramKind;
  programTitle: string;
  options: ProgramOption[];
  initial: OrderInput;
  /** Pesanan yang belum dibayar dan sedang diubah. */
  orderId?: string;
  /** Metode yang dibuka pengelola. Kosong berarti masih simulasi, dan semua metode boleh dicoba. */
  methods: PaymentMethod[];
};

/**
 * Isian terakhir selama aplikasi terbuka, supaya tidak hilang saat pengguna kembali dari halaman pembayaran.
 * Sengaja hanya di memori: tidak tertinggal di HP yang dipakai bersama. Hanya diisi dari tombol di browser.
 */
let draft: { key: string; id: string; input: OrderInput } | undefined;

const METHOD_ICONS = { qris: QrCode, bank_transfer: Landmark };

/** Dua langkah: menentukan pesanan, lalu memilih cara membayar. Langkahnya mengikuti tombol kembali di browser. */
export function CheckoutForm({
  draftKey,
  kind,
  programTitle,
  options,
  initial,
  orderId,
  methods,
}: CheckoutFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const isMethodStep = useSearchParams().get("langkah") === "metode";
  const [saved] = useState(() => (!orderId && draft?.key === draftKey ? draft : undefined));
  const [input, setInput] = useState<OrderInput>(saved?.input ?? initial);
  const [hasStarted, setHasStarted] = useState(Boolean(orderId ?? saved));
  const [nameError, setNameError] = useState<string>();
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();
  const id = useRef(orderId ?? saved?.id);

  const option = options.find((item) => item.id === input.optionId) ?? options[0];
  const isSimulation = methods.length === 0;
  const available = isSimulation ? METHODS : Object.fromEntries(methods.map((key) => [key, METHODS[key]]));
  const method = isSimulation || methods.includes(input.method) ? input.method : methods[0];
  // Halaman yang dimuat ulang di langkah kedua mulai lagi dari awal, karena isiannya sudah hilang.
  const step = isMethodStep && hasStarted ? "metode" : "pesanan";
  const change = (part: Partial<OrderInput>) => setInput((current) => ({ ...current, ...part }));
  const dedication = getDedicationLabel({ dedication: input.dedication, dedication_name: input.dedicationName });

  function next(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validateDedication(input.dedication, input.dedicationName);
    setNameError(found);
    if (found) return document.getElementById("dedication_name")?.focus();
    setHasStarted(true);
    const query = new URLSearchParams(window.location.search);
    query.set("langkah", "metode");
    window.history.pushState(null, "", `${pathname}?${query}`);
    window.scrollTo({ top: 0 });
  }

  function pay() {
    // Satu nomor untuk satu pesanan, jadi tombol yang tertekan dua kali tidak membuat dua pesanan.
    const current = (id.current ??= crypto.randomUUID());
    const values = { ...input, optionId: option.id, method };
    startTransition(async () => {
      const result = await tryAction(() => saveOrder(current, values));
      if ("isLocked" in result && result.isLocked) {
        id.current = undefined;
        draft = undefined;
        return setError("Pesanan sebelumnya sudah diproses. Tekan sekali lagi jika ingin membuat pesanan baru.");
      }
      if (result.error) return setError(result.error);
      draft = { key: draftKey, id: current, input: values };
      router.push(`/family/payments/${current}`);
    });
  }

  if (step === "metode") {
    return (
      <div key="metode" className="animate-page-in space-y-5">
        {isSimulation && <SimulationNotice />}
        <Card aria-labelledby="ringkasan">
          <h2 id="ringkasan" className="mb-4 font-heading text-lg font-semibold">
            Ringkasan pesanan
          </h2>
          <OrderSummary
            title={option.title}
            programTitle={programTitle}
            image={option.image}
            quantity={input.quantity}
            unit={option.unit}
            unitPrice={option.price}
          >
            {dedication && <SummaryRow label="Atas nama">{dedication}</SummaryRow>}
          </OrderSummary>
        </Card>
        <Card>
          <RadioCards
            name="method"
            label="Pilih metode pembayaran"
            options={available}
            icons={METHOD_ICONS}
            value={method}
            onChange={({ target }) => change({ method: target.value as PaymentMethod })}
          />
        </Card>
        <p className="flex items-start gap-2.5 rounded-input bg-primary-soft px-4 py-3 text-[0.9375rem] leading-6">
          <Info aria-hidden size={19} className="mt-0.5 shrink-0 text-link" />
          Pembayaran langsung ke pengelola program. BHAKTI tidak menyimpan uangmu dan tidak menambah biaya.
        </p>
        {error && <FormAlert tone="error">{error}</FormAlert>}
        <div className="grid gap-3 sm:grid-cols-2">
          <Button variant="secondary" onClick={() => window.history.back()} disabled={isPending} className="max-sm:order-2">
            Ubah pesanan
          </Button>
          <Button onClick={pay} isLoading={isPending} loadingText="Menyiapkan">
            Lanjutkan pembayaran
            <ChevronRight aria-hidden size={20} />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form key="pesanan" onSubmit={next} noValidate className="animate-page-in space-y-5">
      {isSimulation && <SimulationNotice />}
      {options.length > 1 ? (
        <Card>
          <RadioCards
            name="option"
            label="Pilih paket"
            options={Object.fromEntries(
              options.map(({ id: key, title, description, price }) => [
                key,
                { label: `${title}, ${formatRupiah(price)}`, description },
              ]),
            )}
            value={option.id}
            onChange={({ target }) => change({ optionId: target.value })}
          />
        </Card>
      ) : (
        <Card>
          <div className="flex items-center gap-4">
            <ProductImage src={option.image} className="size-24 sm:size-32" />
            <div className="min-w-0">
              <h2 className="font-heading text-xl leading-snug font-semibold">{option.title}</h2>
              <p className="mt-0.5 text-[0.9375rem] text-muted">{option.description}</p>
              <p className="mt-2 inline-block rounded-input bg-primary-soft px-3 py-1">
                <span className="font-bold">{formatRupiah(option.price)}</span> / {option.unit}
              </p>
            </div>
          </div>
          {option.max_quantity > 1 && (
            <div className="mt-4 border-t border-line pt-4">
              <QuantitySelector
                value={input.quantity}
                max={option.max_quantity}
                unit={option.unit}
                onChange={(quantity) => change({ quantity })}
              />
            </div>
          )}
        </Card>
      )}

      {kind === "charity" && (
        <Card>
          <RadioCards
            name="dedication"
            label="Sedekah atas nama (opsional)"
            layout="grid"
            options={DEDICATIONS}
            value={input.dedication}
            onChange={({ target }) => {
              setNameError(undefined);
              change({ dedication: target.value as Dedication });
            }}
          />
          {input.dedication === "other" && (
            <div className="grid animate-expand">
              {/* Jarak di sekelilingnya memberi tempat untuk garis fokus. */}
              <div className="-mx-1 overflow-hidden px-1 pt-4 pb-1">
                <TextInput
                  name="dedication_name"
                  label="Nama orang yang diniatkan"
                  placeholder="Masukkan nama..."
                  autoComplete="off"
                  maxLength={NAME_MAX}
                  value={input.dedicationName}
                  error={nameError}
                  describedBy="dedication-info"
                  onChange={({ target }) => {
                    setNameError(undefined);
                    change({ dedicationName: target.value });
                  }}
                />
                <p id="dedication-info" className="mt-2 text-sm text-muted">
                  Boleh lebih dari satu, misalnya Kakek dan Nenek. Nama ini hanya terlihat olehmu dan pengelola.
                </p>
              </div>
            </div>
          )}
        </Card>
      )}

      <Card className="flex items-center justify-between gap-4">
        <p className="font-semibold">{kind === "charity" ? "Total sedekah" : "Total"}</p>
        <output
          aria-live="polite"
          className="rounded-input bg-primary-soft px-4 py-1.5 font-heading text-xl font-bold tabular-nums"
        >
          {formatRupiah(option.price * input.quantity)}
        </output>
      </Card>
      <Button type="submit">
        Pilih metode pembayaran
        <ChevronRight aria-hidden size={20} />
      </Button>
    </form>
  );
}
