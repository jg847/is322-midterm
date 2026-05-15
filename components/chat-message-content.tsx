import type { ReactNode } from "react";

type ChatMessageContentProps = {
  content: string;
  role: "user" | "assistant";
};

type ParsedBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; level: 1 | 2 | 3; text: string }
  | { type: "unordered-list"; items: string[] }
  | { type: "ordered-list"; items: string[] }
  | { type: "callout"; label: string; text: string }
  | { type: "blockquote"; lines: string[] }
  | { type: "divider" };

function normalizeLine(line: string): string {
  return line.trim();
}

function parseBlocks(content: string): ParsedBlock[] {
  const lines = content.split("\n").map(normalizeLine);
  const blocks: ParsedBlock[] = [];
  let paragraphLines: string[] = [];
  let unorderedItems: string[] = [];
  let orderedItems: string[] = [];
  let blockquoteLines: string[] = [];

  function flushParagraph() {
    if (paragraphLines.length > 0) {
      blocks.push({ type: "paragraph", text: paragraphLines.join(" ") });
      paragraphLines = [];
    }
  }

  function flushUnorderedList() {
    if (unorderedItems.length > 0) {
      blocks.push({ type: "unordered-list", items: unorderedItems });
      unorderedItems = [];
    }
  }

  function flushOrderedList() {
    if (orderedItems.length > 0) {
      blocks.push({ type: "ordered-list", items: orderedItems });
      orderedItems = [];
    }
  }

  function flushBlockquote() {
    if (blockquoteLines.length > 0) {
      blocks.push({ type: "blockquote", lines: blockquoteLines });
      blockquoteLines = [];
    }
  }

  function flushAll() {
    flushParagraph();
    flushUnorderedList();
    flushOrderedList();
    flushBlockquote();
  }

  for (const line of lines) {
    if (!line) {
      flushAll();
      continue;
    }

    const dividerMatch = /^-{3,}$/.test(line);
    if (dividerMatch) {
      flushAll();
      blocks.push({ type: "divider" });
      continue;
    }

    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      flushAll();
      blocks.push({
        type: "heading",
        level: headingMatch[1].length as 1 | 2 | 3,
        text: headingMatch[2],
      });
      continue;
    }

    const blockquoteMatch = line.match(/^>\s?(.*)$/);
    if (blockquoteMatch) {
      flushParagraph();
      flushUnorderedList();
      flushOrderedList();
      blockquoteLines.push(blockquoteMatch[1]);
      continue;
    }

    const unorderedMatch = line.match(/^[-*]\s+(.+)$/);
    if (unorderedMatch) {
      flushParagraph();
      flushOrderedList();
      flushBlockquote();
      unorderedItems.push(unorderedMatch[1]);
      continue;
    }

    const orderedMatch = line.match(/^\d+[.)]\s+(.+)$/);
    if (orderedMatch) {
      flushParagraph();
      flushUnorderedList();
      flushBlockquote();
      orderedItems.push(orderedMatch[1]);
      continue;
    }

    const calloutMatch = line.match(/^(Tip|Tips|Recommendation|Recommendations|Next step|Next steps|Why it works|Best option|Watch out):\s+(.+)$/i);
    if (calloutMatch) {
      flushAll();
      blocks.push({
        type: "callout",
        label: calloutMatch[1],
        text: calloutMatch[2],
      });
      continue;
    }

    flushUnorderedList();
    flushOrderedList();
    flushBlockquote();
    paragraphLines.push(line);
  }

  flushAll();
  return blocks;
}

function renderInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean);

  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={`${part}-${index}`}>{part.slice(2, -2)}</strong>;
    }

    if (part.startsWith("`") && part.endsWith("`")) {
      return <code key={`${part}-${index}`}>{part.slice(1, -1)}</code>;
    }

    return part;
  });
}

function splitCardItem(text: string): { title: string; description: string | null } {
  const parts = text.split(/\s+[—–-]\s+/);

  if (parts.length >= 2) {
    return {
      title: parts[0],
      description: parts.slice(1).join(" - "),
    };
  }

  return {
    title: text,
    description: null,
  };
}

export function ChatMessageContent({ content, role }: ChatMessageContentProps) {
  const blocks = parseBlocks(content);
  const renderedBlocks: ReactNode[] = [];

  for (let index = 0; index < blocks.length; index += 1) {
    const block = blocks[index];
    const nextBlock = blocks[index + 1];

    if (
      role === "assistant" &&
      block.type === "heading" &&
      block.level >= 2 &&
      nextBlock &&
      (nextBlock.type === "unordered-list" || nextBlock.type === "ordered-list")
    ) {
      renderedBlocks.push(
        <section key={`section-${index}`} className="message-section-group">
          <h3 className="message-section-title">{renderInline(block.text)}</h3>
          <div className={`message-card-grid ${nextBlock.type === "ordered-list" ? "steps" : "options"}`}>
            {nextBlock.items.map((item, itemIndex) => {
              const card = splitCardItem(item);

              return (
                <article key={`${item}-${itemIndex}`} className="message-option-card">
                  {nextBlock.type === "ordered-list" ? <span className="message-step-index">{itemIndex + 1}</span> : null}
                  <strong className="message-option-title">{renderInline(card.title)}</strong>
                  {card.description ? <p className="message-option-body">{renderInline(card.description)}</p> : null}
                </article>
              );
            })}
          </div>
        </section>,
      );
      index += 1;
      continue;
    }

    if (block.type === "heading") {
      const HeadingTag = block.level === 1 ? "h1" : block.level === 2 ? "h2" : "h3";

      renderedBlocks.push(
        <HeadingTag key={`${block.type}-${index}`} className={`message-heading level-${block.level}`}>
          {renderInline(block.text)}
        </HeadingTag>,
      );
      continue;
    }

    if (block.type === "unordered-list") {
      renderedBlocks.push(
        <ul key={`${block.type}-${index}`} className="message-list">
          {block.items.map((item) => (
            <li key={item}>{renderInline(item)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    if (block.type === "ordered-list") {
      renderedBlocks.push(
        <ol key={`${block.type}-${index}`} className="message-list ordered">
          {block.items.map((item) => (
            <li key={item}>{renderInline(item)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    if (block.type === "blockquote") {
      renderedBlocks.push(
        <blockquote key={`${block.type}-${index}`} className="message-blockquote">
          {block.lines.map((line) => (
            <p key={line} className="message-paragraph">
              {renderInline(line)}
            </p>
          ))}
        </blockquote>,
      );
      continue;
    }

    if (block.type === "callout") {
      renderedBlocks.push(
        <section key={`${block.type}-${index}`} className="message-callout">
          <span className="message-callout-label">{block.label}</span>
          <p className="message-paragraph">{renderInline(block.text)}</p>
        </section>,
      );
      continue;
    }

    if (block.type === "divider") {
      renderedBlocks.push(<hr key={`${block.type}-${index}`} className="message-divider" />);
      continue;
    }

    renderedBlocks.push(
      <p key={`${block.type}-${index}`} className="message-paragraph">
        {renderInline(block.text)}
      </p>,
    );
  }

  return (
    <div className={`message-content ${role}`}>
      {renderedBlocks}
    </div>
  );
}