import React, { useMemo, useState } from 'react';
import { Copy, Check } from 'lucide-react';
import readmeRaw from '../../README.md?raw';

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[`*_~]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function renderInline(text) {
  // Split on inline code, links, bold, italic
  const tokens = [];
  let remaining = text;
  let key = 0;

  const pattern = /(`[^`]+`|\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/;
  while (remaining.length > 0) {
    const match = remaining.match(pattern);
    if (!match) {
      tokens.push(remaining);
      break;
    }
    if (match.index > 0) {
      tokens.push(remaining.slice(0, match.index));
    }
    const token = match[0];
    if (token.startsWith('`')) {
      tokens.push(
        <code
          key={key++}
          className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[12px] text-amber-300"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('[')) {
      const m = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (m) {
        const isExternal = m[2].startsWith('http');
        tokens.push(
          <a
            key={key++}
            href={m[2]}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noreferrer' : undefined}
            className="text-amber-400 underline decoration-amber-500/40 underline-offset-2 hover:text-amber-300"
          >
            {m[1]}
          </a>
        );
      }
    } else if (token.startsWith('**')) {
      tokens.push(
        <strong key={key++} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*')) {
      tokens.push(
        <em key={key++} className="italic text-slate-200">
          {token.slice(1, -1)}
        </em>
      );
    }
    remaining = remaining.slice(match.index + token.length);
  }
  return tokens;
}

function DocsCodeBlock({ lang, code }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-1.5">
        <span className="font-mono text-[11px] uppercase text-slate-400">{lang || 'text'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function parseMarkdownBlocks(md) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  const toc = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.startsWith('```')) {
      const lang = line.slice(3).trim();
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push({ type: 'code', lang, code: codeLines.join('\n') });
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(line.trim())) {
      blocks.push({ type: 'hr' });
      i++;
      continue;
    }

    // Headings
    const hMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (hMatch) {
      const level = hMatch[1].length;
      const text = hMatch[2].trim();
      const id = slugify(text);
      if (level <= 3) {
        toc.push({ level, text: text.replace(/`/g, ''), id });
      }
      blocks.push({ type: 'heading', level, text, id });
      i++;
      continue;
    }

    // GFM Table
    if (line.trim().startsWith('|') && i + 1 < lines.length && /^\|[\s:|-]+\|/.test(lines[i + 1].trim())) {
      const parseRow = (r) =>
        r
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());
      const headers = parseRow(line);
      i += 2; // skip separator row
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseRow(lines[i]));
        i++;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    // Unordered or ordered list
    if (/^\s*[-*]\s+/.test(line) || /^\s*\d+\.\s+/.test(line)) {
      const ordered = /^\s*\d+\.\s+/.test(line);
      const items = [];
      while (i < lines.length && (/^\s*[-*]\s+/.test(lines[i]) || /^\s*\d+\.\s+/.test(lines[i]))) {
        items.push(lines[i].replace(/^\s*(?:[-*]|\d+\.)\s+/, ''));
        i++;
      }
      blocks.push({ type: 'list', ordered, items });
      continue;
    }

    // Blank line
    if (!line.trim()) {
      i++;
      continue;
    }

    // Paragraph
    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].startsWith('```') &&
      !lines[i].match(/^#{1,3}\s+/) &&
      !/^---+$/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith('|') &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i])
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push({ type: 'p', text: paraLines.join(' ') });
  }

  return { blocks, toc };
}

export function DocsPage() {
  const { blocks, toc } = useMemo(() => parseMarkdownBlocks(readmeRaw), []);

  return (
    <div className="mx-auto flex max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:px-8">
      {/* Sticky TOC Sidebar */}
      <aside className="hidden w-60 shrink-0 lg:block">
        <div className="sticky top-20 space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Documentation (README.md)
          </div>
          <nav className="space-y-1 border-l border-slate-800 pl-3 text-xs">
            {toc.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`block py-1 text-slate-400 hover:text-amber-300 ${
                  item.level === 3 ? 'pl-3 text-[11px]' : ''
                }`}
              >
                {item.text}
              </a>
            ))}
          </nav>
        </div>
      </aside>

      {/* Rendered Markdown Content */}
      <article className="min-w-0 flex-1 space-y-4 text-sm leading-relaxed text-slate-300">
        {blocks.map((b, idx) => {
          if (b.type === 'hr') {
            return <hr key={idx} className="my-8 border-slate-800" />;
          }
          if (b.type === 'heading') {
            if (b.level === 1) {
              return (
                <h1 key={idx} id={b.id} className="text-3xl font-extrabold tracking-tight text-white">
                  {renderInline(b.text)}
                </h1>
              );
            }
            if (b.level === 2) {
              return (
                <h2
                  key={idx}
                  id={b.id}
                  className="pt-4 text-xl font-bold tracking-tight text-white"
                >
                  {renderInline(b.text)}
                </h2>
              );
            }
            return (
              <h3 key={idx} id={b.id} className="pt-2 text-base font-semibold text-amber-300">
                {renderInline(b.text)}
              </h3>
            );
          }
          if (b.type === 'code') {
            return <DocsCodeBlock key={idx} lang={b.lang} code={b.code} />;
          }
          if (b.type === 'table') {
            return (
              <div
                key={idx}
                className="my-4 overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/60"
              >
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 bg-slate-900 text-slate-300">
                    <tr>
                      {b.headers.map((h, hi) => (
                        <th key={hi} className="px-4 py-2.5 font-semibold">
                          {renderInline(h)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {b.rows.map((row, ri) => (
                      <tr key={ri}>
                        {row.map((cell, ci) => (
                          <td key={ci} className="px-4 py-2.5 text-slate-300">
                            {renderInline(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }
          if (b.type === 'list') {
            const Tag = b.ordered ? 'ol' : 'ul';
            return (
              <Tag
                key={idx}
                className={`space-y-1.5 pl-5 ${b.ordered ? 'list-decimal' : 'list-disc'}`}
              >
                {b.items.map((item, ii) => (
                  <li key={ii}>{renderInline(item)}</li>
                ))}
              </Tag>
            );
          }
          return <p key={idx}>{renderInline(b.text)}</p>;
        })}
      </article>
    </div>
  );
}
