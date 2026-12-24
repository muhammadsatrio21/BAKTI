"use client";

import { ChevronDown, Info, RotateCcw, SendHorizontal, Square, SquarePen } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent, type SubmitEvent } from "react";
import { FormAlert } from "@/components/ui/FormAlert";
import { splitAnswer } from "./answer";
import { AnswerBubble, UserBubble } from "./Bubble";
import { QUESTION_MAX, type ChatMessage, type CompanionMode, type HelpKind } from "./config";
import { COMPANION_TOPICS, type CompanionTopic, type GuideItem } from "./guides";
import { HelpCard } from "./HelpCard";
import { readEvents } from "./readStream";
import type { Ref } from "./refs";

type ChatRoomProps = {
  mode: CompanionMode;
  greeting: string;
  guides: GuideItem[];
  refs: Ref[];
  /** Percakapan tersimpan yang sedang dibuka, atau id untuk percakapan baru. */
  conversationId: string;
  initialMessages: ChatMessage[];
  isChild: boolean;
};

/** Satu tanya jawab di layar. */
type Turn = {
  question: string;
  answer: string;
  source: "ai" | "guide";
  refs?: string[];
  help?: HelpKind;
  status: "writing" | "done" | "stopped" | "failed";
  error?: string;
};

const FAILED = "Jawabannya belum bisa diambil. Periksa koneksi internetmu, lalu coba lagi.";

function toTurns(messages: ChatMessage[]): Turn[] {
  const turns: Turn[] = [];
  for (const { role, content } of messages) {
    if (role === "user") turns.push({ question: content, answer: "", source: "ai", status: "done" });
    else if (turns.length > 0) turns[turns.length - 1].answer = content;
  }
  return turns;
}

/** Tiga titik selama jawaban belum mulai datang. */
function Writing() {
  return (
    <span className="inline-flex items-center gap-1.5 py-1.5" role="status">
      <span className="sr-only">Sedang menulis jawaban</span>
      {[0, 1, 2].map((dot) => (
        <span
          key={dot}
          aria-hidden
          style={{ animationDelay: `${dot * 180}ms` }}
          className="size-2 animate-pulse rounded-full bg-link"
        />
      ))}
    </span>
  );
}

export function ChatRoom({
  mode,
  greeting,
  guides,
  refs,
  conversationId: initialId,
  initialMessages,
  isChild,
}: ChatRoomProps) {
  const router = useRouter();
  // Halaman bisa dimuat ulang di tengah obrolan, sedangkan id-nya harus tetap.
  const [conversationId] = useState(initialId);
  const [turns, setTurns] = useState<Turn[]>(() => toTurns(initialMessages));
  const [question, setQuestion] = useState("");
  const [topic, setTopic] = useState<CompanionTopic>();
  const abortRef = useRef<AbortController>(null);
  const lastTurnRef = useRef<HTMLDivElement>(null);
  const hasAsked = useRef(false);
  const last = turns.at(-1);
  const isWriting = last?.status === "writing";
  const canAsk = mode === "ready";

  useEffect(() => () => abortRef.current?.abort(), []);

  // Pertanyaan baru dinaikkan ke atas layar saat dikirim dan saat jawabannya selesai, supaya jawaban terbaca dari awal.
  // Pembaca yang sudah menggulir melewatinya tidak ditarik kembali.
  const turnCount = useRef(turns.length);
  useEffect(() => {
    const isNew = turns.length > turnCount.current;
    turnCount.current = turns.length;
    const top = lastTurnRef.current?.getBoundingClientRect().top ?? 0;
    if (isNew || (hasAsked.current && !isWriting && top > 0)) {
      hasAsked.current = true;
      const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      lastTurnRef.current?.scrollIntoView({ block: "start", behavior: isCalm ? "instant" : "smooth" });
    }
  }, [turns.length, isWriting]);

  const updateLast = (change: (turn: Turn) => Turn) =>
    setTurns((current) => current.map((turn, index) => (index === current.length - 1 ? change(turn) : turn)));

  async function ask(text: string, earlier: Turn[]) {
    const history: ChatMessage[] = earlier
      .filter(({ source, answer }) => source === "ai" && answer.trim())
      .flatMap(({ question, answer }) => [
        { role: "user" as const, content: question },
        { role: "assistant" as const, content: answer },
      ]);
    setTurns([...earlier, { question: text, answer: "", source: "ai", status: "writing" }]);
    const abort = new AbortController();
    abortRef.current = abort;
    try {
      const response = await fetch("/api/companion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId, question: text, history }),
        signal: abort.signal,
      });
      if (!response.ok || !response.body || !response.headers.get("Content-Type")?.includes("ndjson")) {
        throw new Error("Jawaban server tidak dikenal");
      }
      let isFinished = false;
      for await (const event of readEvents(response.body)) {
        if (event.type === "text") updateLast((turn) => ({ ...turn, answer: turn.answer + event.text }));
        else if (event.type === "help") updateLast((turn) => ({ ...turn, help: event.kind }));
        else if (event.type === "blocked") updateLast((turn) => ({ ...turn, answer: event.text }));
        else {
          isFinished = true;
          if (event.type === "error") updateLast((turn) => ({ ...turn, status: "failed", error: event.message }));
          else {
            updateLast((turn) => ({ ...turn, status: "done" }));
            // Daftar percakapan di samping ikut diperbarui.
            if (event.isSaved) router.refresh();
          }
        }
      }
      if (!isFinished) throw new Error("Jawaban terputus");
    } catch {
      if (abort.signal.aborted) updateLast((turn) => ({ ...turn, status: "stopped" }));
      else updateLast((turn) => ({ ...turn, status: "failed", error: FAILED }));
    }
  }

  function send(event?: SubmitEvent<HTMLFormElement>) {
    event?.preventDefault();
    const text = question.trim();
    if (!text || isWriting) return;
    setQuestion("");
    void ask(text, turns);
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // Di layar sentuh, Enter tetap membuat baris baru.
    const hasKeyboard = window.matchMedia("(hover: hover)").matches;
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing && hasKeyboard) {
      event.preventDefault();
      send();
    }
  }

  function choose(guide: GuideItem) {
    if (isWriting) return;
    if (canAsk) return void ask(guide.question, turns);
    setTurns([
      ...turns,
      { question: guide.question, answer: guide.answer, refs: guide.refs, source: "guide", status: "done" },
    ]);
  }

  function reset() {
    abortRef.current?.abort();
    setTurns([]);
    setTopic(undefined);
    // Id baru supaya percakapan berikutnya tidak masuk ke yang lama.
    router.push(`/sahabat-ai?baru=${crypto.randomUUID()}`);
  }

  const findRefs = (ids: string[]) => refs.filter(({ id }) => ids.includes(id));
  const asked = new Set(turns.map((turn) => turn.question));
  const suggestions = guides.filter((guide) => (!topic || guide.topic === topic) && !asked.has(guide.question));
  const topics = [...new Set(guides.map((guide) => guide.topic))];
  const author = canAsk ? "Sahabat Bhakti AI" : "BHAKTI";

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start xl:grid-cols-[minmax(0,1fr)_20rem]">
      <section aria-label="Percakapan" className="min-w-0 rounded-card border border-line bg-surface-2 shadow-card">
        <div role="log" aria-live="polite" aria-busy={isWriting} className="space-y-5 p-4 sm:p-6">
          <AnswerBubble author={author}>{greeting}</AnswerBubble>
          {turns.map((turn, index) => {
            const { text, refs: ids } = splitAnswer(turn.answer);
            const isLast = index === turns.length - 1;
            const isAi = turn.source === "ai";
            return (
              <div key={index} ref={isLast ? lastTurnRef : undefined} className="scroll-mt-24 space-y-4">
                <UserBubble>{turn.question}</UserBubble>
                {turn.help && <HelpCard kind={turn.help} />}
                {(text || (turn.status === "writing" && !(turn.help === "self"))) && (
                  <AnswerBubble
                    author={isAi ? "Sahabat Bhakti AI" : "BHAKTI"}
                    refs={turn.status === "writing" ? [] : findRefs(turn.refs ?? ids)}
                    note={
                      turn.status === "writing"
                        ? undefined
                        : isAi
                          ? "Saran AI, bukan fatwa atau konseling profesional."
                          : "Ditulis BHAKTI, bukan AI."
                    }
                  >
                    {text || <Writing />}
                  </AnswerBubble>
                )}
                {turn.status === "stopped" && <p className="text-sm text-muted">Jawaban dihentikan.</p>}
                {turn.error && <FormAlert tone="error">{turn.error}</FormAlert>}
                {isLast && isAi && canAsk && (turn.status === "failed" || turn.status === "stopped") && (
                  <button
                    type="button"
                    onClick={() => ask(turn.question, turns.slice(0, -1))}
                    className="inline-flex min-h-11 items-center gap-2 rounded-button border border-input-line bg-surface px-4 font-semibold text-link hover:bg-surface-2"
                  >
                    <RotateCcw aria-hidden size={18} /> Coba lagi
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="space-y-3 border-t border-line p-4 sm:px-6">
          {suggestions.length > 0 && !isWriting && (
            <div>
              <h2 className="mb-2.5 font-heading font-semibold">
                {topic ? COMPANION_TOPICS[topic].label : "Pertanyaan yang bisa dicoba"}
              </h2>
              <ul key={topic ?? "semua"} className="flex animate-fade-in flex-wrap gap-2">
                {suggestions.slice(0, canAsk && !topic ? 3 : 6).map((guide) => (
                  <li key={guide.id} className="min-w-0">
                    <button
                      type="button"
                      onClick={() => choose(guide)}
                      className="min-h-11 rounded-button bg-primary-soft px-4 py-2 text-left text-[0.9375rem] leading-snug font-semibold transition-colors hover:bg-line"
                    >
                      {guide.question}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {turns.length > 0 && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-11 items-center gap-2 rounded-md font-semibold text-link underline-offset-4 hover:underline"
            >
              <SquarePen aria-hidden size={18} /> Mulai percakapan baru
            </button>
          )}
        </div>

        {canAsk && (
          <form
            onSubmit={send}
            className="sticky bottom-[calc(66px+env(safe-area-inset-bottom))] z-10 rounded-b-card border-t border-line bg-surface p-3 sm:px-5 md:bottom-0"
          >
            <label htmlFor="pertanyaan" className="sr-only">
              Pertanyaanmu
            </label>
            <div className="flex items-end gap-2 rounded-input border border-input-line bg-surface p-1.5 pl-4 focus-within:border-action focus-within:ring-3 focus-within:ring-action/20">
              <textarea
                id="pertanyaan"
                rows={1}
                value={question}
                maxLength={QUESTION_MAX}
                placeholder="Tulis pertanyaanmu"
                onChange={(event) => setQuestion(event.target.value)}
                onKeyDown={onKeyDown}
                className="field-sizing-content max-h-36 min-h-11 min-w-0 flex-1 resize-none bg-transparent py-2.5 text-base leading-6 placeholder:text-muted focus:outline-none"
              />
              {isWriting ? (
                <button
                  type="button"
                  onClick={() => abortRef.current?.abort()}
                  aria-label="Hentikan jawaban"
                  className="grid size-11 shrink-0 place-items-center rounded-input border border-input-line text-link hover:bg-surface-2"
                >
                  <Square aria-hidden size={16} fill="currentColor" strokeWidth={0} />
                </button>
              ) : (
                <button
                  type="submit"
                  aria-label="Kirim pertanyaan"
                  disabled={!question.trim()}
                  className="grid size-11 shrink-0 place-items-center rounded-input bg-action text-on-action transition-colors hover:bg-action-hover disabled:opacity-60"
                >
                  <SendHorizontal aria-hidden size={20} />
                </button>
              )}
            </div>
            <p className="mt-2 flex items-start gap-1.5 text-sm text-muted">
              <Info aria-hidden size={16} className="mt-0.5 shrink-0" />
              Jawaban AI bisa keliru. Jangan tulis nama lengkap, alamat, atau rahasia.
            </p>
          </form>
        )}
      </section>

      <nav
        aria-label="Topik pilihan"
        className="rounded-card border border-line bg-surface p-4 shadow-card max-lg:order-first"
      >
        <details open={isChild || undefined} className="group lg:hidden">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-heading text-lg font-semibold">
            Topik pilihan
            <ChevronDown aria-hidden size={20} className="text-link transition-transform group-open:rotate-180" />
          </summary>
          <TopicList topics={topics} current={topic} onSelect={setTopic} />
        </details>
        <div className="max-lg:hidden">
          <h2 className="font-heading text-lg font-semibold">Topik pilihan</h2>
          <TopicList topics={topics} current={topic} onSelect={setTopic} />
        </div>
      </nav>
    </div>
  );
}

type TopicListProps = {
  topics: CompanionTopic[];
  current?: CompanionTopic;
  onSelect: (topic?: CompanionTopic) => void;
};

function TopicList({ topics, current, onSelect }: TopicListProps) {
  return (
    <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
      {topics.map((id) => (
        <li key={id}>
          <button
            type="button"
            aria-pressed={id === current}
            onClick={() => onSelect(id === current ? undefined : id)}
            className="flex min-h-12 w-full items-center rounded-input border border-line px-3.5 py-2 text-left text-[0.9375rem] leading-snug font-semibold transition-colors hover:border-input-line aria-pressed:border-action aria-pressed:bg-primary-soft"
          >
            {COMPANION_TOPICS[id].label}
          </button>
        </li>
      ))}
    </ul>
  );
}
