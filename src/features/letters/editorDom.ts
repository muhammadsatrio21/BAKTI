import { groupBlocks, type Block, type LetterContent, type Span } from "./content";

type Marks = Omit<Span, "text">;

const BLOCK_TAGS = new Set(["P", "DIV", "LI", "UL", "OL", "H1", "H2", "H3", "BLOCKQUOTE"]);

function getMarks(element: HTMLElement, inherited: Marks): Marks {
  const { tagName, style } = element;
  const isBold =
    tagName === "B" || tagName === "STRONG" || style.fontWeight === "bold" || Number(style.fontWeight) >= 600;
  const isItalic = tagName === "I" || tagName === "EM" || style.fontStyle === "italic";
  const isUnderlined =
    tagName === "U" || style.textDecorationLine === "underline" || style.textDecoration === "underline";
  return {
    ...inherited,
    ...(isBold && { bold: true as const }),
    ...(isItalic && { italic: true as const }),
    ...(isUnderlined && { underline: true as const }),
  };
}

/** Membaca isi kotak tulis menjadi data. */
export function readEditor(root: HTMLElement): LetterContent {
  const content: LetterContent = [];
  let current: Block | null = null;

  function visit(node: Node, marks: Marks, type: Block["type"]) {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = (node.textContent ?? "").replace(/\u00a0/g, " ").replace(/[\r\n]+/g, " ");
      if (!text) return;
      if (!current) content.push((current = { type, spans: [] }));
      const last = current.spans.at(-1);
      if (last && last.bold === marks.bold && last.italic === marks.italic && last.underline === marks.underline) {
        last.text += text;
      } else {
        current.spans.push({ text, ...marks });
      }
      return;
    }
    if (!(node instanceof HTMLElement)) return;
    if (node.tagName === "BR") {
      // Baris kosong, atau pindah baris di tengah paragraf.
      if (!current) content.push({ type, spans: [] });
      current = null;
      return;
    }
    const isBlock = BLOCK_TAGS.has(node.tagName);
    const isEmptyLine = isBlock && node.childNodes.length === 0;
    if (isBlock) current = null;
    if (isEmptyLine) content.push({ type: node.tagName === "LI" ? "item" : "paragraph", spans: [] });
    const nextType = node.tagName === "LI" ? "item" : isBlock ? "paragraph" : type;
    node.childNodes.forEach((child) => visit(child, getMarks(node, marks), nextType));
    if (isBlock) current = null;
  }

  root.childNodes.forEach((child) => visit(child, {}, "paragraph"));
  return content;
}

function createSpan({ text, bold, italic, underline }: Span): Node {
  let node: Node = document.createTextNode(text);
  for (const tag of [underline && "u", italic && "i", bold && "b"]) {
    if (!tag) continue;
    const wrapper = document.createElement(tag);
    wrapper.append(node);
    node = wrapper;
  }
  return node;
}

/** Mengisi kotak tulis dari data. Memakai createElement, jadi teks tidak pernah dibaca sebagai HTML. */
export function fillEditor(root: HTMLElement, content: LetterContent) {
  const createBlock = (tag: "p" | "li", { spans }: Block) => {
    const element = document.createElement(tag);
    element.append(...(spans.length ? spans.map(createSpan) : [document.createElement("br")]));
    return element;
  };
  root.replaceChildren(
    ...groupBlocks(content).map(({ type, blocks }) => {
      if (type === "paragraph") return createBlock("p", blocks[0]);
      const list = document.createElement("ul");
      list.append(...blocks.map((block) => createBlock("li", block)));
      return list;
    }),
  );
}
