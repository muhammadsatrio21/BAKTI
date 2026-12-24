import { groupBlocks, type LetterContent, type Span } from "./content";

function Text({ span: { text, bold, italic, underline } }: { span: Span }) {
  let node = <>{text}</>;
  if (underline) node = <u>{node}</u>;
  if (italic) node = <em>{node}</em>;
  if (bold) node = <strong>{node}</strong>;
  return node;
}

const renderSpans = (spans: Span[]) =>
  spans.length ? spans.map((span, index) => <Text key={index} span={span} />) : <br />;

export function LetterBody({ content }: { content: LetterContent }) {
  return (
    <div className="letter-body leading-relaxed break-words">
      {groupBlocks(content).map(({ type, blocks }, index) =>
        type === "item" ? (
          <ul key={index}>
            {blocks.map(({ spans }, item) => (
              <li key={item}>{renderSpans(spans)}</li>
            ))}
          </ul>
        ) : (
          <p key={index}>{renderSpans(blocks[0].spans)}</p>
        ),
      )}
    </div>
  );
}
