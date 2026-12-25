import { createHash } from "node:crypto";
import { after } from "next/server";
import { splitAnswer } from "@/features/companion/answer";
import { ANSWER_MAX, getCompanionMode, parseChatRequest, type ChatEvent } from "@/features/companion/config";
import { isAllowedByGuardian } from "@/features/companion/data";
import { buildSystemPrompt } from "@/features/companion/prompt";
import { getRefs } from "@/features/companion/refs";
import { BLOCKED_ANSWER, detectHelp, hasSacredQuote } from "@/features/companion/safety";
import {
  COMPANION_MODEL,
  createCompanionClient,
  getServiceErrorMessage,
  isCompanionConfigured,
  MAX_TOKENS,
  TIMEOUT_MS,
} from "@/features/companion/service";
import { requireAccount, requireDatabase } from "@/features/profile/account";
import { getDatabaseErrorMessage } from "@/lib/database/errors";
import { isUuid } from "@/lib/ids";

export const maxDuration = 60;

const HEADERS = { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" };
const REFUSED = "Aku tidak bisa membantu untuk pertanyaan itu. Coba tanyakan hal lain seputar adab atau keluarga.";

const encode = (event: ChatEvent) => new TextEncoder().encode(`${JSON.stringify(event)}\n`);
const reply = (...events: ChatEvent[]) =>
  new Response(events.map((event) => `${JSON.stringify(event)}\n`).join(""), { headers: HEADERS });
const fail = (message: string) => reply({ type: "error", message });

/**
 * Meneruskan pertanyaan ke layanan AI. Urutannya: periksa akun dan izin, periksa tanda bahaya,
 * hitung batas pemakaian, baru memanggil AI. Setiap jawaban diperiksa selama mengalir.
 */
export async function POST(request: Request) {
  const { user, profile, preferences } = await requireAccount();
  const body: unknown = await request.json().catch(() => null);
  const input = parseChatRequest(body);
  const conversationId = (body as { conversationId?: unknown } | null)?.conversationId;
  if (!input || !isUuid(conversationId)) return fail("Pertanyaannya belum bisa dibaca. Tulis ulang, ya.");

  const isTeen = profile.age_group === "teen";
  const mode = getCompanionMode(
    profile.age_group,
    isTeen && (await isAllowedByGuardian(user.id)),
    isCompanionConfigured(),
  );
  if (mode === "offline") return fail("Sahabat Bhakti AI belum aktif.");
  if (mode !== "ready") return fail(getDatabaseErrorMessage({ message: "ai_not_allowed" }));

  const help = detectHelp(input.question);
  // Pesan tentang menyakiti diri tidak dikirim ke AI dan tidak disimpan. Pengguna langsung diarahkan ke manusia.
  if (help === "self") return reply({ type: "help", kind: help }, { type: "done", isSaved: false });

  const supabase = await requireDatabase();
  const claim = await supabase.rpc("claim_ai_request");
  if (claim.error) return fail(getDatabaseErrorMessage(claim.error));

  const isIslamic = preferences.content === "islamic";
  const { rules, personal } = buildSystemPrompt(
    { ageGroup: profile.age_group, familyContext: preferences.family_context, isIslamic },
    getRefs(isIslamic),
  );
  const abort = new AbortController();
  const signal = AbortSignal.any([request.signal, abort.signal, AbortSignal.timeout(TIMEOUT_MS)]);

  /** Riwayat hanya tersimpan jika dinyalakan, dan tidak pernah untuk pesan tentang bahaya. */
  async function save(answer: string): Promise<boolean> {
    if (help || !answer) return false;
    const { data } = await supabase.rpc("save_ai_turn", {
      p_conversation: conversationId,
      p_question: input!.question,
      p_answer: answer.slice(0, ANSWER_MAX),
    });
    return data === true;
  }

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let isOpen = true;
      const send = (event: ChatEvent) => {
        if (isOpen) controller.enqueue(encode(event));
      };
      let answer = "";
      try {
        if (help) send({ type: "help", kind: help });
        const messages = createCompanionClient().messages.stream(
          {
            model: COMPANION_MODEL,
            max_tokens: MAX_TOKENS,
            output_config: { effort: "medium" },
            system: [
              { type: "text", text: rules, cache_control: { type: "ephemeral" } },
              { type: "text", text: personal },
            ],
            messages: [...input.history, { role: "user", content: input.question }],
            // Kode acak tetap untuk melacak penyalahgunaan, tanpa memberi tahu siapa penggunanya.
            metadata: { user_id: createHash("sha256").update(`bhakti:${user.id}`).digest("hex") },
          },
          { signal },
        );
        for await (const event of messages) {
          if (event.type !== "content_block_delta" || event.delta.type !== "text_delta") continue;
          answer += event.delta.text;
          if (hasSacredQuote(answer)) {
            abort.abort();
            send({ type: "blocked", text: BLOCKED_ANSWER });
            send({ type: "done", isSaved: await save(BLOCKED_ANSWER) });
            return;
          }
          send({ type: "text", text: event.delta.text });
        }
        const final = await messages.finalMessage();
        if (final.stop_reason === "refusal") {
          send({ type: "blocked", text: REFUSED });
          send({ type: "done", isSaved: false });
        } else if (!splitAnswer(answer).text) {
          send({ type: "error", message: "Jawabannya belum selesai. Coba lagi, ya." });
        } else {
          send({ type: "done", isSaved: await save(answer) });
        }
      } catch (error) {
        // Pengguna menekan Hentikan atau menutup halaman. Bagian yang sudah tampil tetap boleh disimpan.
        if (request.signal.aborted) {
          after(() => save(answer));
        } else {
          console.error("companion", error instanceof Error ? error.name : "unknown");
          send({ type: "error", message: getServiceErrorMessage(error) });
        }
      } finally {
        isOpen = false;
        try {
          controller.close();
        } catch {
          // Sambungan sudah ditutup dari sisi pengguna.
        }
      }
    },
    cancel: () => abort.abort(),
  });
  return new Response(stream, { headers: HEADERS });
}
