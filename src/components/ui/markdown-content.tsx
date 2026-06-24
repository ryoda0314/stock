import { TexFormula } from "@/components/ui/tex-formula";

/** Render inline content with **bold** and $math$ support */
function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  // Match $...$ (math) and **...** (bold)
  const regex = /(\$(.+?)\$)|(\*\*(.+?)\*\*)/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    // Text before this match
    if (match.index > lastIndex) {
      parts.push(
        <span key={`${keyPrefix}-${lastIndex}`}>
          {text.slice(lastIndex, match.index)}
        </span>
      );
    }

    if (match[2]) {
      // Math: $...$
      parts.push(
        <TexFormula
          key={`${keyPrefix}-m${match.index}`}
          tex={match[2]}
          displayMode={false}
        />
      );
    } else if (match[4]) {
      // Bold: **...**
      parts.push(
        <strong key={`${keyPrefix}-b${match.index}`}>{match[4]}</strong>
      );
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(
      <span key={`${keyPrefix}-${lastIndex}`}>{text.slice(lastIndex)}</span>
    );
  }

  return parts.length > 0 ? parts : [text];
}

/** Render a single line with inline formatting */
function InlineText({ text, keyPrefix }: { text: string; keyPrefix: string }) {
  if (/\$|(\*\*)/.test(text)) {
    return <>{renderInline(text, keyPrefix)}</>;
  }
  return <>{text}</>;
}

interface MarkdownContentProps {
  content: string;
  className?: string;
}

export function MarkdownContent({ content, className }: MarkdownContentProps) {
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let inList = false;
  let listItems: { text: string; isChecklist: boolean }[] = [];
  let inTable = false;
  let tableRows: string[][] = [];

  const flushList = () => {
    if (listItems.length > 0) {
      elements.push(
        <ul
          key={`list-${elements.length}`}
          className="mb-4 ml-4 space-y-1 list-disc text-sm text-foreground/90"
        >
          {listItems.map((item, i) => (
            <li key={i}>
              <InlineText text={item.text} keyPrefix={`li-${elements.length}-${i}`} />
            </li>
          ))}
        </ul>
      );
      listItems = [];
    }
    inList = false;
  };

  const flushTable = () => {
    if (tableRows.length > 0) {
      const header = tableRows[0];
      const body = tableRows.slice(2); // skip separator row
      elements.push(
        <div key={`table-${elements.length}`} className="mb-4 overflow-x-auto">
          <table className="w-full text-sm border border-border rounded">
            <thead>
              <tr className="bg-muted">
                {header.map((cell, i) => (
                  <th key={i} className="px-3 py-2 text-left font-medium">
                    {cell.trim()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {body.map((row, i) => (
                <tr key={i} className="border-t border-border">
                  {row.map((cell, j) => (
                    <td key={j} className="px-3 py-2">
                      {cell.trim()}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      tableRows = [];
    }
    inTable = false;
  };

  for (const line of lines) {
    // Table
    if (line.startsWith("|")) {
      if (!inTable) {
        flushList();
        inTable = true;
      }
      const cells = line
        .split("|")
        .filter((c) => c.trim() !== "" && !c.match(/^[-:]+$/));
      if (cells.length > 0 || !line.match(/^\|[-|: ]+\|$/)) {
        tableRows.push(cells);
      }
      continue;
    }
    if (inTable) flushTable();

    // Heading
    if (line.startsWith("### ")) {
      flushList();
      elements.push(
        <h4
          key={`h4-${elements.length}`}
          className="mb-2 mt-6 text-base font-bold"
        >
          {line.slice(4)}
        </h4>
      );
      continue;
    }
    if (line.startsWith("## ")) {
      flushList();
      elements.push(
        <h3
          key={`h3-${elements.length}`}
          className="mb-3 mt-8 text-lg font-bold"
        >
          {line.slice(3)}
        </h3>
      );
      continue;
    }

    // Checklist
    if (line.startsWith("- [ ] ")) {
      if (!inList) inList = true;
      listItems.push({ text: line.slice(6), isChecklist: true });
      continue;
    }

    // Bullet list
    if (line.startsWith("- ")) {
      if (!inList) inList = true;
      listItems.push({ text: line.slice(2), isChecklist: false });
      continue;
    }
    if (inList) flushList();

    // Numbered list
    if (/^\d+\.\s/.test(line)) {
      const num = line.match(/^\d+/)![0];
      const text = line.replace(/^\d+\.\s/, "");
      elements.push(
        <p
          key={`ol-${elements.length}`}
          className="mb-1 ml-4 text-sm text-foreground/90"
        >
          {num}.{" "}
          <InlineText text={text} keyPrefix={`ol-${elements.length}`} />
        </p>
      );
      continue;
    }

    // Blockquote
    if (line.startsWith("> ")) {
      elements.push(
        <blockquote
          key={`bq-${elements.length}`}
          className="mb-4 border-l-2 border-primary pl-4 italic text-sm text-muted-foreground"
        >
          {line.slice(2)}
        </blockquote>
      );
      continue;
    }

    // Empty line
    if (line.trim() === "") continue;

    // Paragraph
    elements.push(
      <p
        key={`p-${elements.length}`}
        className="mb-3 text-sm text-foreground/90 leading-relaxed"
      >
        <InlineText text={line} keyPrefix={`p-${elements.length}`} />
      </p>
    );
  }

  flushList();
  flushTable();

  return <div className={className}>{elements}</div>;
}
