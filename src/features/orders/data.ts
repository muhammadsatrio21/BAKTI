import "server-only";
import { requireDatabase } from "@/features/profile/account";
import type { ProgramKind } from "@/features/programs/config";
import { URL_SECONDS } from "@/lib/database/storage";
import type { Order, OrderEvent, OrderStatus, PaymentAccount, PaymentMethod } from "./config";
import { PROOF_BUCKET } from "./storage";

const COLUMNS = `id, code, program_id, kind, option_id, quantity, unit_price, total, dedication, dedication_name, method,
  status, is_simulation, review_note, distribution, distributed_on, created_at,
  option:program_options!inner (title, unit, image), program:programs!inner (title, organizer_id)`;

export type OrderFilter = { statuses?: readonly OrderStatus[]; search?: string; isOldestFirst?: boolean };

/** Aturan RLS membatasi setiap kueri pada pesanan milik pengguna yang sedang masuk. */
export async function getOrders(kind: ProgramKind, filter: OrderFilter, limit: number): Promise<Order[]> {
  const supabase = await requireDatabase();
  let query = supabase.from("orders").select(COLUMNS).eq("kind", kind);
  if (filter.statuses) query = query.in("status", filter.statuses);
  if (filter.search) {
    query = /^bh-/i.test(filter.search)
      ? query.ilike("code", `${filter.search}%`)
      : query.ilike("option.title", `%${filter.search}%`);
  }
  const { data, error } = await query
    .order("created_at", { ascending: filter.isOldestFirst ?? false })
    .limit(limit)
    .overrideTypes<Order[], { merge: false }>();
  if (error) throw new Error("Riwayat gagal dimuat", { cause: error });
  return data;
}

export async function getOrder(id: string): Promise<Order | null> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("orders")
    .select(COLUMNS)
    .eq("id", id)
    .maybeSingle()
    .overrideTypes<Order, { merge: false }>();
  if (error) throw new Error("Pesanan gagal dimuat", { cause: error });
  return data;
}

/** Pendaftaran yang masih berlaku untuk sebuah kelas. */
export async function getEnrollments(): Promise<Map<string, Pick<Order, "id" | "status">>> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("orders")
    .select("id, program_id, status, is_simulation, program:programs!inner (accepts_payments)")
    .eq("kind", "class")
    .neq("status", "cancelled")
    .overrideTypes<
      (Pick<Order, "id" | "program_id" | "status" | "is_simulation"> & { program: { accepts_payments: boolean } })[],
      { merge: false }
    >();
  if (error) throw new Error("Pendaftaran gagal dimuat", { cause: error });
  // Setelah pembayaran dibuka, percobaan simulasi tidak lagi dihitung sebagai pendaftaran.
  const valid = data.filter(({ is_simulation, program }) => !(is_simulation && program.accepts_payments));
  return new Map(valid.map(({ id, program_id, status }) => [program_id, { id, status }]));
}

export async function getOrderEvents(orderId: string): Promise<OrderEvent[]> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("order_events")
    .select("status, created_at")
    .eq("order_id", orderId)
    .order("id");
  if (error) throw new Error("Riwayat pesanan gagal dimuat", { cause: error });
  return data as OrderEvent[];
}

/** Metode yang sudah dikonfirmasi pengelola. Kosong berarti programnya masih simulasi. */
export async function getPaymentMethods(programId: string): Promise<PaymentMethod[]> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase.rpc("get_payment_methods", { p_program: programId });
  if (error) throw new Error("Metode pembayaran gagal dimuat", { cause: error });
  return data as PaymentMethod[];
}

/** Rekening resmi untuk pesanan yang sedang dibayar. Kosong selama simulasi: database tidak mengirimkannya. */
export async function getPaymentAccount({ method, program }: Order): Promise<PaymentAccount | null> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("payment_accounts")
    .select("method, holder, bank_name, account_number, qris_image")
    .eq("organizer_id", program.organizer_id)
    .eq("method", method)
    .maybeSingle<PaymentAccount>();
  if (error) throw new Error("Rekening gagal dimuat", { cause: error });
  return data;
}

/** Bukti terakhir yang dikirim, lewat alamat sementara yang hanya dibuat untuk pemiliknya. */
export async function getProofUrl(orderId: string): Promise<string | null> {
  const supabase = await requireDatabase();
  const { data } = await supabase
    .from("payment_proofs")
    .select("path")
    .eq("order_id", orderId)
    .not("submitted_at", "is", null)
    .order("submitted_at", { ascending: false })
    .limit(1)
    .maybeSingle<{ path: string }>();
  if (!data) return null;
  const signed = await supabase.storage.from(PROOF_BUCKET).createSignedUrl(data.path, URL_SECONDS);
  return signed.data?.signedUrl ?? null;
}

/** Tautan kelas per sesi. Database hanya memberikannya kepada peserta yang pembayarannya berhasil. */
export async function getClassAccess(programId: string): Promise<Map<number, string>> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase.rpc("get_class_access", { p_program: programId });
  if (error) throw new Error("Akses kelas gagal dimuat", { cause: error });
  return new Map((data as { session: number; url: string }[]).map(({ session, url }) => [session, url]));
}
