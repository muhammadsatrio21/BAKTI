import "server-only";
import { cache } from "react";
import { requireDatabase } from "@/features/profile/account";
import type { DistributionReport, Program, ProgramKind } from "./config";

const COLUMNS = `id, kind, category, title, summary, description, accepts_payments,
  organizer:organizers (name),
  options:program_options (id, title, description, price, unit, max_quantity, image, is_available),
  posters:program_posters (position, title, alt, src, width, height),
  sessions:class_sessions (position, topics, speaker, speaker_role, starts_at)`;

/** Program yang sedang terbit. Isinya diatur di Table Editor Supabase, lihat docs/pembayaran.md. */
export const getPrograms = cache(async (kind: ProgramKind): Promise<Program[]> => {
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("programs")
    .select(COLUMNS)
    .eq("kind", kind)
    .eq("is_published", true)
    .order("position")
    .order("position", { referencedTable: "program_options" })
    .order("position", { referencedTable: "program_posters" })
    .order("position", { referencedTable: "class_sessions" })
    .overrideTypes<Program[], { merge: false }>();
  if (error) throw new Error("Program gagal dimuat", { cause: error });
  return data.map((program) => ({ ...program, options: program.options.filter((option) => option.is_available) }));
});

export const getProgram = async (kind: ProgramKind, id: string) =>
  (await getPrograms(kind)).find((program) => program.id === id);

export async function getDistributionReports(programId: string): Promise<DistributionReport[]> {
  const supabase = await requireDatabase();
  const { data, error } = await supabase
    .from("distribution_reports")
    .select("id, distributed_on, recipient, mushaf_count, book_count, package_count, note")
    .eq("program_id", programId)
    .order("distributed_on", { ascending: false })
    .limit(50);
  if (error) throw new Error("Laporan penyaluran gagal dimuat", { cause: error });
  return data;
}
