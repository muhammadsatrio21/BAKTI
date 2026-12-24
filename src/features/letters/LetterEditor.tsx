"use client";

import { AlignLeft, Bold, Italic, List, Lock, Underline } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { SproutScene } from "@/components/brand/Illustrations";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { SelectInput } from "@/components/ui/SelectInput";
import { TextInput } from "@/components/ui/TextInput";
import { useToast } from "@/components/ui/Toast";
import { useAutosave, type SaveStatus } from "@/lib/useAutosave";
import { saveLetter, type LetterInput } from "./actions";
import { RECIPIENTS, TITLE_MAX, type LetterStatus } from "./config";
import { fillEditor, readEditor } from "./editorDom";

const TOOLS = [
  { command: "bold", label: "Tebal", Icon: Bold },
  { command: "italic", label: "Miring", Icon: Italic },
  { command: "underline", label: "Garis bawah", Icon: Underline },
  { command: "insertUnorderedList", label: "Daftar", Icon: List },
] as const;

const STATUS_TEXT: Record<SaveStatus, string> = {
  idle: "Tulisanmu tersimpan otomatis.",
  saving: "Menyimpan",
  saved: "Tersimpan",
  failed: "Belum tersimpan",
};

const RECIPIENT_OPTIONS = Object.entries(RECIPIENTS).map(([value, { label }]) => ({ value, label: `Untuk ${label}` }));

type LetterEditorProps = { id: string; status: LetterStatus; initial: LetterInput };

export function LetterEditor({ id, status, initial }: LetterEditorProps) {
  const router = useRouter();
  const showToast = useToast();
  const editor = useRef<HTMLDivElement>(null);
  const [input, setInput] = useState(initial);
  const [active, setActive] = useState<string[]>([]);
  const [isLeaving, startLeaving] = useTransition();

  const save = useCallback((value: string) => saveLetter(id, JSON.parse(value) as LetterInput), [id]);
  const autosave = useAutosave(JSON.stringify(input), save);
  const change = (values: Partial<LetterInput>) => setInput((current) => ({ ...current, ...values }));

  // Kotak tulis dikelola browser, jadi React hanya mengisinya sekali.
  const [initialContent] = useState(initial.content);
  useEffect(() => {
    if (editor.current) fillEditor(editor.current, initialContent);
  }, [initialContent]);

  // Tombol menyala sesuai tulisan di posisi kursor.
  useEffect(() => {
    function update() {
      const { anchorNode } = document.getSelection() ?? {};
      if (!anchorNode || !editor.current?.contains(anchorNode)) return;
      setActive(TOOLS.map(({ command }) => command).filter((command) => document.queryCommandState(command)));
    }
    document.addEventListener("selectionchange", update);
    return () => document.removeEventListener("selectionchange", update);
  }, []);

  function format(command: string) {
    editor.current?.focus();
    document.execCommand(command);
    readContent();
  }

  function readContent() {
    if (editor.current) change({ content: readEditor(editor.current) });
  }

  function preview() {
    startLeaving(async () => {
      if (await autosave.saveNow(true)) router.push(`/family/letters/${id}/kartu`);
    });
  }

  async function saveByHand() {
    if (await autosave.saveNow(true)) showToast(status === "draft" ? "Draf tersimpan" : "Surat tersimpan");
  }

  const isList = active.includes("insertUnorderedList");
  const toolClass =
    "grid size-11 place-items-center rounded-input text-link transition-colors hover:bg-primary-soft aria-pressed:bg-primary-soft";

  return (
    <div className="space-y-5" onBlur={() => autosave.saveNow()}>
      <SelectInput
        name="recipient"
        label="Untuk"
        options={RECIPIENT_OPTIONS}
        value={input.recipient}
        onChange={(event) => change({ recipient: event.target.value as LetterInput["recipient"] })}
      />
      <TextInput
        name="title"
        label="Judul surat"
        placeholder="Misalnya Terima kasih, Ibu"
        maxLength={TITLE_MAX}
        value={input.title}
        onChange={(event) => change({ title: event.target.value })}
      />
      <div>
        <p id="isi-surat" className="mb-2 text-sm font-bold">
          Isi surat
        </p>
        <div className="relative isolate overflow-hidden rounded-input border border-input-line bg-surface transition-[border-color,box-shadow] duration-200 focus-within:border-action focus-within:ring-3 focus-within:ring-action/20">
          <div role="toolbar" aria-label="Bentuk tulisan" className="flex gap-1 border-b border-line bg-surface-2 p-1">
            {TOOLS.map(({ command, label, Icon }) => (
              <button
                key={command}
                type="button"
                aria-label={label}
                title={label}
                aria-pressed={active.includes(command)}
                // Kursor tetap di kotak tulis saat tombol ditekan.
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => format(command)}
                className={`${toolClass} ${command === "insertUnorderedList" ? "ml-2" : ""}`}
              >
                <Icon aria-hidden size={19} />
              </button>
            ))}
            <button
              type="button"
              aria-label="Paragraf biasa"
              title="Paragraf biasa"
              aria-pressed={!isList}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => isList && format("insertUnorderedList")}
              className={toolClass}
            >
              <AlignLeft aria-hidden size={19} />
            </button>
          </div>
          <div
            ref={editor}
            role="textbox"
            aria-multiline
            aria-labelledby="isi-surat"
            contentEditable
            suppressContentEditableWarning
            onFocus={() => document.execCommand("defaultParagraphSeparator", false, "p")}
            onInput={readContent}
            onPaste={(event) => {
              // Hanya teksnya yang ditempel, tanpa gaya dan gambar dari luar.
              event.preventDefault();
              document.execCommand("insertText", false, event.clipboardData.getData("text/plain"));
            }}
            className="letter-body min-h-72 px-4 py-3 pb-24 text-base leading-relaxed break-words outline-none md:min-h-80"
          />
          <SproutScene level={1} className="pointer-events-none absolute right-0 bottom-0 -z-10 h-24 opacity-80" />
        </div>
        <p role="status" className="mt-2 text-sm text-muted">
          {STATUS_TEXT[autosave.status]}
        </p>
      </div>

      {autosave.error && <FormAlert tone="error">{autosave.error}</FormAlert>}
      <p className="flex items-center gap-3 rounded-input bg-surface-2 px-4 py-3 text-[0.9375rem]">
        <Lock aria-hidden size={18} className="shrink-0 text-link" />
        Pribadi sampai kamu memilih berbagi
      </p>
      <div className="grid gap-3 min-[360px]:grid-cols-2">
        <Button variant="secondary" className="px-3!" onClick={preview} isLoading={isLeaving}>
          Pratinjau kartu
        </Button>
        <Button className="px-3!" onClick={saveByHand}>
          {status === "draft" ? "Simpan draf" : "Simpan surat"}
        </Button>
      </div>
    </div>
  );
}
