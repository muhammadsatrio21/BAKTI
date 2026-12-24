import type { ChatEvent } from "./config";

/** Membaca jawaban server baris demi baris. Potongan jaringan bisa berhenti di tengah baris. */
export async function* readEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<ChatEvent> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let rest = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      rest += decoder.decode(value, { stream: !done });
      const lines = rest.split("\n");
      rest = lines.pop() ?? "";
      for (const line of lines) if (line) yield JSON.parse(line) as ChatEvent;
      if (done) return;
    }
  } finally {
    reader.releaseLock();
  }
}
