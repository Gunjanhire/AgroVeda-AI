import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

type BlockNode =
  | { type: 'heading'; level: 1 | 2 | 3 | 4; text: string }
  | { type: 'paragraph'; lines: string[] }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'code'; language: string; code: string }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'blockquote'; lines: string[] }
  | { type: 'hr' };

function isTableSeparatorLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes('|')) return false;
  const cells = trimmed
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
  return cells.length > 0 && cells.every((c) => /^:?-{3,}:?$/.test(c));
}

function parseTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function isBlockStart(lines: string[], idx: number): boolean {
  const line = lines[idx];
  const trimmed = line.trim();
  if (!trimmed) return true;
  if (/^```/.test(trimmed)) return true;
  if (/^#{1,4}\s+/.test(trimmed)) return true;
  if (/^([-*_])\1{2,}$/.test(trimmed)) return true;
  if (/^>\s?/.test(trimmed)) return true;
  if (/^[-*•]\s+/.test(trimmed)) return true;
  if (/^\d+\.\s+/.test(trimmed)) return true;
  if (
    trimmed.includes('|') &&
    idx + 1 < lines.length &&
    isTableSeparatorLine(lines[idx + 1])
  ) {
    return true;
  }
  return false;
}

function parseMarkdownBlocks(markdown: string): BlockNode[] {
  const normalized = markdown.replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  const blocks: BlockNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block
    const fenceMatch = trimmed.match(/^```([a-zA-Z0-9_-]*)\s*$/);
    if (fenceMatch) {
      const language = fenceMatch[1] || '';
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length && lines[i].trim().startsWith('```')) {
        i += 1;
      }
      blocks.push({ type: 'code', language, code: codeLines.join('\n') });
      continue;
    }

    // Horizontal rule
    if (/^([-*_])\1{2,}$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      i += 1;
      continue;
    }

    // Heading
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.*)$/);
    if (headingMatch) {
      const level = Math.min(4, headingMatch[1].length) as 1 | 2 | 3 | 4;
      blocks.push({ type: 'heading', level, text: headingMatch[2].trim() });
      i += 1;
      continue;
    }

    // Table
    if (
      trimmed.includes('|') &&
      i + 1 < lines.length &&
      isTableSeparatorLine(lines[i + 1])
    ) {
      const headers = parseTableRow(lines[i]);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length) {
        const rowLine = lines[i].trim();
        if (!rowLine || !rowLine.includes('|')) break;
        rows.push(parseTableRow(rowLine));
        i += 1;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    // Blockquote
    if (/^>\s?/.test(trimmed)) {
      const quoteLines: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i].trim())) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push({ type: 'blockquote', lines: quoteLines });
      continue;
    }

    // Unordered list
    if (/^[-*•]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length) {
        const current = lines[i].trim();
        const match = current.match(/^[-*•]\s+(.*)$/);
        if (match) {
          items.push(match[1]);
          i += 1;
        } else if (
          items.length > 0 &&
          current &&
          /^\s{2,}/.test(lines[i]) &&
          !isBlockStart(lines, i)
        ) {
          items[items.length - 1] += ` ${current}`;
          i += 1;
        } else {
          break;
        }
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length) {
        const current = lines[i].trim();
        const match = current.match(/^\d+\.\s+(.*)$/);
        if (match) {
          items.push(match[1]);
          i += 1;
        } else if (
          items.length > 0 &&
          current &&
          /^\s{2,}/.test(lines[i]) &&
          !isBlockStart(lines, i)
        ) {
          items[items.length - 1] += ` ${current}`;
          i += 1;
        } else {
          break;
        }
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    // Paragraph
    const paraLines: string[] = [rawLine.trim()];
    i += 1;
    while (i < lines.length && !isBlockStart(lines, i)) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    blocks.push({ type: 'paragraph', lines: paraLines });
  }

  return blocks;
}

/**
 * Safely renders inline Markdown tokens (code, bold+italic, bold, italic)
 * into React nodes without ever using dangerouslySetInnerHTML.
 */
function renderInlineTokens(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRegex = /(`[^`]+`|\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|__[^_]+__|\*[^*\n]+\*)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let partIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${partIdx++}`;

    if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key}
          className="px-1.5 py-0.5 rounded-md bg-[#153226]/8 dark:bg-[#0B1913] text-[#153226] dark:text-[#C5EF45] font-mono text-[0.85em] border border-[#9CAF88]/25"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('***') && token.endsWith('***')) {
      nodes.push(
        <strong key={key} className="font-bold italic text-[#153226] dark:text-white">
          {token.slice(3, -3)}
        </strong>
      );
    } else if (
      (token.startsWith('**') && token.endsWith('**')) ||
      (token.startsWith('__') && token.endsWith('__'))
    ) {
      nodes.push(
        <strong key={key} className="font-bold text-[#153226] dark:text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={key} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else {
      nodes.push(token);
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

const CodeBlock: React.FC<{ language: string; code: string }> = ({ language, code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <div className="my-3 rounded-xl overflow-hidden border border-[#9CAF88]/30 bg-[#0F241B] text-[#F7F5EF]">
      <div className="flex items-center justify-between px-3.5 py-2 bg-[#153226] border-b border-white/10 text-[11px]">
        <span className="font-semibold uppercase tracking-wider text-[#9CAF88]">
          {language || 'Code'}
        </span>
        <button
          type="button"
          onClick={handleCopyCode}
          className="inline-flex items-center gap-1 text-[#F7F5EF]/80 hover:text-[#C5EF45] transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-[#C5EF45]" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="p-3.5 overflow-x-auto text-xs leading-relaxed font-mono">
        <code>{code}</code>
      </pre>
    </div>
  );
};

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, className = '' }) => {
  const blocks = parseMarkdownBlocks(content);

  return (
    <div className={`space-y-3 text-sm leading-relaxed text-[#1F2D24] dark:text-[#E5ECE6] ${className}`}>
      {blocks.map((block, index) => {
        const key = `md-block-${index}`;

        switch (block.type) {
          case 'heading': {
            if (block.level === 1) {
              return (
                <h3
                  key={key}
                  className="text-base sm:text-lg font-extrabold text-[#153226] dark:text-white tracking-tight pt-1"
                >
                  {renderInlineTokens(block.text, key)}
                </h3>
              );
            }
            if (block.level === 2) {
              return (
                <h4
                  key={key}
                  className="text-[15px] sm:text-base font-bold text-[#153226] dark:text-white tracking-tight pt-1"
                >
                  {renderInlineTokens(block.text, key)}
                </h4>
              );
            }
            return (
              <h5
                key={key}
                className="text-sm font-bold text-[#315B3B] dark:text-[#C5EF45] pt-0.5"
              >
                {renderInlineTokens(block.text, key)}
              </h5>
            );
          }

          case 'paragraph':
            return (
              <p key={key} className="leading-relaxed whitespace-pre-wrap break-words">
                {block.lines.map((line, lIdx) => (
                  <React.Fragment key={`${key}-l-${lIdx}`}>
                    {lIdx > 0 && <br />}
                    {renderInlineTokens(line, `${key}-l-${lIdx}`)}
                  </React.Fragment>
                ))}
              </p>
            );

          case 'ul':
            return (
              <ul
                key={key}
                className="list-disc pl-5 space-y-1.5 marker:text-[#315B3B] dark:marker:text-[#C5EF45]"
              >
                {block.items.map((item, iIdx) => (
                  <li key={`${key}-li-${iIdx}`} className="leading-relaxed break-words">
                    {renderInlineTokens(item, `${key}-li-${iIdx}`)}
                  </li>
                ))}
              </ul>
            );

          case 'ol':
            return (
              <ol
                key={key}
                className="list-decimal pl-5 space-y-1.5 marker:font-semibold marker:text-[#315B3B] dark:marker:text-[#C5EF45]"
              >
                {block.items.map((item, iIdx) => (
                  <li key={`${key}-oli-${iIdx}`} className="leading-relaxed break-words">
                    {renderInlineTokens(item, `${key}-oli-${iIdx}`)}
                  </li>
                ))}
              </ol>
            );

          case 'blockquote':
            return (
              <blockquote
                key={key}
                className="border-l-3 border-[#9CAF88] bg-[#F7F5EF] dark:bg-[#0B1913]/80 pl-3.5 pr-3 py-2 rounded-r-xl text-[#33463B] dark:text-[#D5E0D6] italic"
              >
                {block.lines.map((line, qIdx) => (
                  <p key={`${key}-q-${qIdx}`}>{renderInlineTokens(line, `${key}-q-${qIdx}`)}</p>
                ))}
              </blockquote>
            );

          case 'code':
            return <CodeBlock key={key} language={block.language} code={block.code} />;

          case 'table':
            return (
              <div
                key={key}
                className="my-2 overflow-x-auto rounded-xl border border-[#9CAF88]/30 bg-white dark:bg-[#0B1913]"
              >
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[#F7F5EF] dark:bg-[#153226] border-b border-[#9CAF88]/30">
                      {block.headers.map((header, hIdx) => (
                        <th
                          key={`${key}-th-${hIdx}`}
                          className="px-3 py-2 font-bold text-[#153226] dark:text-[#F7F5EF] whitespace-nowrap"
                        >
                          {renderInlineTokens(header, `${key}-th-${hIdx}`)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#9CAF88]/20">
                    {block.rows.map((row, rIdx) => (
                      <tr
                        key={`${key}-tr-${rIdx}`}
                        className="hover:bg-[#F7F5EF]/60 dark:hover:bg-[#142B20]/60 transition-colors"
                      >
                        {block.headers.map((_, cIdx) => (
                          <td
                            key={`${key}-td-${rIdx}-${cIdx}`}
                            className="px-3 py-2 text-[#2F3E34] dark:text-[#D5E0D6] align-top"
                          >
                            {renderInlineTokens(row[cIdx] ?? '', `${key}-td-${rIdx}-${cIdx}`)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          case 'hr':
            return <hr key={key} className="border-[#9CAF88]/30 my-2" />;

          default:
            return null;
        }
      })}
    </div>
  );
};
