/* eslint-disable @next/next/no-img-element -- previews show editor-supplied https URLs; next/image would need every host allow-listed. */
import type { ReactNode } from 'react';
import { isImageUrl } from '@/services/content.schema';

/** Only web and mail links are rendered; anything else (javascript:, data:) becomes plain text. */
export function safeHref(url: string) { return /^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(url.trim()) ? url.trim() : null; }
/** Images must come from an https origin (or local dev uploads during development). */
export function safeImage(url: string) { return isImageUrl(url.trim()) ? url.trim() : null; }

const inlinePattern = /(`[^`]+`)|!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)|\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|__([^_]+)__|\*([^*]+)\*|_([^_]+)_|~~([^~]+)~~|\{color:(#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}))\}([\s\S]*?)\{\/color\}/g;

/** Renders inline Markdown (code, images, links, bold, italic, strike) as React nodes; raw HTML is shown as text. */
function inline(source: string, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0, n = 0;
  for (const m of source.matchAll(inlinePattern)) {
    if (m.index > last) out.push(source.slice(last, m.index));
    const k = `${key}-${n++}`;
    if (m[1]) out.push(<code key={k} className="bg-surface-3 px-1 font-mono text-[0.9em]">{m[1].slice(1, -1)}</code>);
    else if (m[3] !== undefined) { const src = safeImage(m[3]); out.push(src ? <img key={k} src={src} alt={m[2]} title={m[4]} className="inline-block max-h-96 max-w-full" /> : m[0]); }
    else if (m[5] !== undefined) { const href = safeHref(m[6]); out.push(href ? <a key={k} href={href} rel="noopener noreferrer nofollow" target="_blank" className="text-accent-strong underline">{inline(m[5], k)}</a> : m[5]); }
    else if (m[7] ?? m[8]) out.push(<strong key={k}>{inline(m[7] ?? m[8], k)}</strong>);
    else if (m[9] ?? m[10]) out.push(<em key={k}>{inline(m[9] ?? m[10], k)}</em>);
    else if (m[11]) out.push(<del key={k}>{inline(m[11], k)}</del>);
    else if (m[12] && m[13] !== undefined) out.push(<span key={k} style={{ color: m[12] }}>{inline(m[13], k)}</span>);
    last = m.index + m[0].length;
  }
  if (last < source.length) out.push(source.slice(last));
  return out;
}

const figure = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/;

function parseDocumentEmbed(line: string): { title: string; src: string } | null {
  const match = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(line.trim());
  if (!match) return null;
  const rawLabel = match[1].trim();
  const href = safeHref(match[2]);
  if (!href || /^(mailto:|#)/i.test(href)) return null;
  const hasDocPrefix = /^doc:/i.test(rawLabel);
  const isPdfUrl = /\.pdf(?:[?#].*)?$/i.test(href);
  if (!hasDocPrefix && !isPdfUrl) return null;
  const title = (hasDocPrefix ? rawLabel.slice(4).trim() : rawLabel) || 'Document';
  return { title, src: href };
}
const headings = ['h1', 'h2', 'h3', 'h4'] as const;
const headingClass = ['font-sans text-2xl font-bold tracking-tight', 'font-sans text-xl font-semibold tracking-tight', 'text-lg font-semibold', 'text-base font-semibold'];
const alignClass = { left: 'text-left', center: 'text-center', right: 'text-right' } as const;
type Align = keyof typeof alignClass;

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/(?<!\\)\|$/, '');
  return trimmed.split(/(?<!\\)\|/).map((cell) => cell.trim().replace(/\\\|/g, '|'));
}

function parseTableAlignments(line: string): Align[] | null {
  if (!line.includes('|')) return null;
  const cells = splitTableRow(line);
  if (!cells.length || !cells.every((c) => /^:?-{1,}:?$/.test(c))) return null;
  return cells.map((c) => (c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'right' : 'left'));
}

function isTableStart(lines: string[], index: number): boolean {
  if (index + 1 >= lines.length || !lines[index].includes('|')) return false;
  const aligns = parseTableAlignments(lines[index + 1]);
  return !!aligns && splitTableRow(lines[index]).length === aligns.length;
}

/** Splits Markdown into block elements: headings, lists, quotes, code fences, dividers, tables, figures and paragraphs. */
function blocks(source: string): ReactNode[] {
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const out: ReactNode[] = [];
  let i = 0;
  const take = (test: (line: string, idx: number) => boolean) => { const chunk: string[] = []; while (i < lines.length && test(lines[i], i)) chunk.push(lines[i++]); return chunk; };
  while (i < lines.length) {
    const line = lines[i];
    const k = `b${i}`;
    if (!line.trim()) { i++; continue; }
    if (line.startsWith('```')) {
      const lang = line.slice(3).trim(); i++;
      const code = take((l) => !l.startsWith('```')); i++;
      out.push(<pre key={k} data-lang={lang || undefined} className="overflow-x-auto border border-line bg-surface-2 p-4 font-mono text-[13px] leading-6"><code>{code.join('\n')}</code></pre>);
      continue;
    }
    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    if (heading) { const level = heading[1].length - 1; const Tag = headings[level]; out.push(<Tag key={k} className={headingClass[level]}>{inline(heading[2], k)}</Tag>); i++; continue; }
    if (/^(-{3,}|\*{3,})\s*$/.test(line)) { out.push(<hr key={k} className="border-line" />); i++; continue; }
    if (line.startsWith('>')) {
      const quote = take((l) => l.startsWith('>')).map((l) => l.replace(/^>\s?/, ''));
      out.push(<blockquote key={k} className="border-l-2 border-accent pl-4 text-lg italic text-muted">{blocks(quote.join('\n'))}</blockquote>);
      continue;
    }
    if (/^\s*[-*+]\s+/.test(line)) {
      const items = take((l) => /^\s*[-*+]\s+/.test(l)).map((l) => l.replace(/^\s*[-*+]\s+/, ''));
      out.push(<ul key={k} className="list-disc space-y-1 pl-6">{items.map((item, j) => <li key={j}>{inline(item, `${k}-${j}`)}</li>)}</ul>);
      continue;
    }
    if (/^\s*\d+[.)]\s+/.test(line)) {
      const startNum = Number(/^\s*(\d+)[.)]\s+/.exec(line)?.[1] ?? 1);
      const items = take((l) => /^\s*\d+[.)]\s+/.test(l)).map((l) => l.replace(/^\s*\d+[.)]\s+/, ''));
      out.push(<ol key={k} start={startNum !== 1 ? startNum : undefined} className="list-decimal space-y-1 pl-6">{items.map((item, j) => <li key={j}>{inline(item, `${k}-${j}`)}</li>)}</ol>);
      continue;
    }
    if (isTableStart(lines, i)) {
      const headers = splitTableRow(lines[i]);
      const aligns = parseTableAlignments(lines[i + 1])!;
      i += 2;
      const bodyLines = take((l) => !!l.trim() && l.includes('|') && !/^(#{1,4}\s|```|>)/.test(l));
      const rows = bodyLines.map((l) => {
        const cells = splitTableRow(l);
        return headers.map((_, c) => cells[c] ?? '');
      });
      out.push(
        <div key={k} className="overflow-x-auto border border-line">
          <table className="w-full border-collapse text-sm">
            <thead className="bg-surface-2">
              <tr>{headers.map((cell, c) => <th key={c} className={`border-b border-r border-line px-3 py-2 font-semibold last:border-r-0 ${alignClass[aligns[c]]}`}>{inline(cell, `${k}-h-${c}`)}</th>)}</tr>
            </thead>
            {rows.length > 0 && (
              <tbody>
                {rows.map((row, r) => (
                  <tr key={r} className="border-t border-line">
                    {row.map((cell, c) => <td key={c} className={`border-r border-line px-3 py-2 align-top last:border-r-0 ${alignClass[aligns[c]]}`}>{inline(cell, `${k}-r${r}-${c}`)}</td>)}
                  </tr>
                ))}
              </tbody>
            )}
          </table>
        </div>,
      );
      continue;
    }
    const fig = figure.exec(line.trim());
    if (fig && safeImage(fig[2])) {
      out.push(<figure key={k} className="space-y-2"><img src={safeImage(fig[2]) ?? undefined} alt={fig[1]} className="max-h-[480px] w-full border border-line object-contain" />
        {fig[3] && <figcaption className="text-center text-xs text-muted">{fig[3]}</figcaption>}</figure>);
      i++; continue;
    }
    const doc = parseDocumentEmbed(line);
    if (doc) {
      const embedSrc = doc.src.includes('#')
        ? `${doc.src}&toolbar=0&navpanes=0&view=FitH`
        : `${doc.src}#toolbar=0&navpanes=0&view=FitH`;
      out.push(
        <div key={k} className="my-4 overflow-hidden border border-line bg-surface-2">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface px-4 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="border border-accent/50 bg-accent/10 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                PDF
              </span>
              <span className="truncate text-sm font-medium">{doc.title}</span>
            </div>
            <div className="flex shrink-0 items-center gap-3 font-mono text-xs">
              <a href={doc.src} target="_blank" rel="noopener noreferrer" className="text-accent-strong hover:underline">
                Open ↗
              </a>
            </div>
          </div>
          <iframe src={embedSrc} title={doc.title} loading="lazy" className="h-[75vh] min-h-[540px] w-full border-0 bg-white" />
        </div>,
      );
      i++; continue;
    }
    const para = take((l, idx) => !!l.trim() && !/^(#{1,4}\s|```|>|\s*[-*+]\s|\s*\d+[.)]\s|-{3,}\s*$)/.test(l) && !isTableStart(lines, idx) && !parseDocumentEmbed(l));
    if (!para.length) { out.push(<p key={k}>{inline(line, k)}</p>); i++; continue; }
    out.push(<p key={k}>{para.flatMap((l, j) => j ? [<br key={`${k}-br${j}`} />, ...inline(l, `${k}-${j}`)] : inline(l, `${k}-${j}`))}</p>);
  }
  return out;
}

/** Safe Markdown preview: builds React elements only, never injects HTML. */
export default function Markdown({ source, className = '' }: { source: string; className?: string }) {
  return <div className={`space-y-4 leading-7 ${className}`}>{blocks(source)}</div>;
}
