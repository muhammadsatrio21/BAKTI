import { redirect } from "next/navigation";
import { requireAccount } from "@/features/profile/account";
import { isGrownUp, isOption } from "@/features/profile/options";
import { PROGRAM_PATHS, type Program, type ProgramOption } from "@/features/programs/config";
import { isUuid } from "@/lib/ids";
import { CheckoutForm } from "./CheckoutForm";
import { DEDICATIONS, type OrderInput } from "./config";
import { getOrder, getPaymentMethods } from "./data";

type CheckoutPageProps = {
  program: Program;
  options: ProgramOption[];
  params: Record<string, string | string[] | undefined>;
};

/** Isi halaman pemesanan. `?pesanan=` membuka lagi pesanan yang belum dibayar, `?niat=` memilihkan niatnya. */
export async function CheckoutPage({ program, options, params }: CheckoutPageProps) {
  const { user, profile } = await requireAccount();
  // Database juga menolaknya. Di sini hanya supaya pengguna di bawah 18 tahun tidak melihat formulirnya.
  if (!isGrownUp(profile.age_group)) redirect(`${PROGRAM_PATHS[program.kind]}/${program.id}`);

  const [order, methods] = await Promise.all([
    isUuid(params.pesanan) ? getOrder(params.pesanan) : null,
    getPaymentMethods(program.id),
  ]);
  const editable =
    order?.status === "pending_payment" && options.some(({ id }) => id === order.option_id) ? order : null;
  const { niat } = params;
  const initial: OrderInput = editable
    ? {
        optionId: editable.option_id,
        quantity: editable.quantity,
        dedication: editable.dedication,
        dedicationName: editable.dedication_name ?? "",
        method: editable.method,
      }
    : {
        optionId: options[0].id,
        quantity: 1,
        dedication:
          program.kind === "charity" && typeof niat === "string" && isOption(DEDICATIONS, niat) ? niat : "none",
        dedicationName: "",
        method: "qris",
      };
  const optionKey = options.map(({ id }) => id).join();

  return (
    <div className="mx-auto max-w-reading">
      <CheckoutForm
        key={editable?.id}
        draftKey={`${user.id}:${optionKey}`}
        kind={program.kind}
        programTitle={program.title}
        options={options}
        initial={initial}
        orderId={editable?.id}
        methods={methods}
      />
    </div>
  );
}
