import { safeHref } from '../Markdown';

export const TABLE_TEMPLATE = [
  '| Column 1 | Column 2 | Column 3 |',
  '| --- | --- | --- |',
  '| Cell 1 | Cell 2 | Cell 3 |',
].join('\n');

const SKIP_TAGS = new Set(['STYLE', 'SCRIPT', 'META', 'LINK', 'TITLE', 'XML', 'COLGROUP', 'COL']);
const CELL_BLOCK_TAGS = new Set(['P', 'DIV', 'LI', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'BLOCKQUOTE']);

function wrapInline(text: string, marker: string, endMarker = marker): string {
  const lead = /^\s+/.exec(text)?.[0] ?? '';
  const trail = /\s+$/.exec(text)?.[0] ?? '';
  const core = text.trim();
  return core ? `${lead}${marker}${core}${endMarker}${trail}` : text;
}

function extractHexColor(el: HTMLElement): string | null {
  const raw = (el.style?.color || el.getAttribute('color') || '').trim().toLowerCase();
  if (!raw || raw === 'black' || raw === 'windowtext' || raw === 'inherit' || raw === 'initial') return null;
  if (/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/.test(raw)) {
    return raw === '#000' || raw === '#000000' ? null : raw;
  }
  const rgb = /^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/.exec(raw);
  if (!rgb) return null;
  const hex = `#${[rgb[1], rgb[2], rgb[3]].map((n) => Math.min(255, Number(n)).toString(16).padStart(2, '0')).join('')}`;
  return hex === '#000000' ? null : hex;
}

function inlineFromNode(node: Node, inCell: boolean): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return (node.textContent ?? '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ');
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return '';

  const el = node as HTMLElement;
  const tag = el.tagName.toUpperCase();
  if (SKIP_TAGS.has(tag)) return '';
  if (tag === 'BR') return inCell ? ' ' : '\n';

  const raw = Array.from(el.childNodes).map((c) => inlineFromNode(c, inCell)).join('');
  if (!raw.trim()) return raw.includes('\n') ? '\n' : raw ? ' ' : '';

  if (tag === 'CODE') return wrapInline(raw, '`');
  if (tag === 'STRONG' || tag === 'B' || el.style?.fontWeight === 'bold' || Number(el.style?.fontWeight) >= 600) {
    return wrapInline(raw, '**');
  }
  if (tag === 'EM' || tag === 'I' || el.style?.fontStyle === 'italic') {
    return wrapInline(raw, '*');
  }
  if (tag === 'DEL' || tag === 'S' || tag === 'STRIKE') {
    return wrapInline(raw, '~~');
  }
  if (tag === 'A') {
    const href = safeHref(el.getAttribute('href') ?? '');
    if (href) return `[${raw.trim()}](${href})`;
  }
  if (tag === 'SPAN' || tag === 'FONT') {
    const hex = extractHexColor(el);
    if (hex) return wrapInline(raw, `{color:${hex}}`, '{/color}');
  }
  if (inCell && CELL_BLOCK_TAGS.has(tag)) return `${raw.trim()} `;
  return raw;
}

function cellText(cell: HTMLTableCellElement): string {
  return inlineFromNode(cell, true)
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/(?<!\\)\|/g, '\\|');
}

function cellAlignment(cell: HTMLTableCellElement | undefined): string {
  if (!cell) return '---';
  const align = (cell.style?.textAlign || cell.getAttribute('align') || '').toLowerCase().trim();
  if (align === 'center') return ':---:';
  if (align === 'right') return '---:';
  return '---';
}

/** Converts an HTML <table> element (including Word/Excel/Docs markup with spans) to a GFM Markdown table. */
export function htmlTableToMarkdown(table: HTMLTableElement): string {
  const rows = Array.from(table.rows);
  if (!rows.length) return '';

  const grid: string[][] = [];
  const occupied: boolean[][] = [];
  const rowAligns: string[] = [];

  rows.forEach((tr, r) => {
    grid[r] ??= [];
    occupied[r] ??= [];
    let c = 0;
    for (const cell of Array.from(tr.cells)) {
      while (occupied[r][c]) {
        grid[r][c] ??= '';
        c++;
      }
      const cs = Math.max(1, cell.colSpan || 1);
      const rs = Math.max(1, cell.rowSpan || 1);
      grid[r][c] = cellText(cell);
      if (r === 0) rowAligns[c] = cellAlignment(cell);
      for (let dr = 0; dr < rs; dr++) {
        for (let dc = 0; dc < cs; dc++) {
          if (dr === 0 && dc === 0) continue;
          occupied[r + dr] ??= [];
          grid[r + dr] ??= [];
          occupied[r + dr][c + dc] = true;
          grid[r + dr][c + dc] = '';
          if (r === 0 && dr === 0) rowAligns[c + dc] = '---';
        }
      }
      c += cs;
    }
  });

  const colCount = Math.max(...grid.map((r) => r.length), 0);
  if (colCount === 0) return '';

  const formatRow = (cells: string[]) => `| ${Array.from({ length: colCount }, (_, i) => cells[i] ?? '').join(' | ')} |`;
  const sep = `| ${Array.from({ length: colCount }, (_, i) => rowAligns[i] ?? '---').join(' | ')} |`;
  const [header, ...body] = grid;
  return [formatRow(header), sep, ...body.map(formatRow)].join('\n');
}

function blocksFromContainer(container: HTMLElement): string[] {
  const out: string[] = [];
  for (const child of Array.from(container.children)) {
    const el = child as HTMLElement;
    const tag = el.tagName.toUpperCase();
    if (SKIP_TAGS.has(tag)) continue;
    if (tag === 'TABLE') {
      const md = htmlTableToMarkdown(el as HTMLTableElement);
      if (md) out.push(md);
      continue;
    }
    if (el.querySelector('table')) {
      out.push(...blocksFromContainer(el));
      continue;
    }
    if (/^H[1-4]$/.test(tag)) {
      const text = inlineFromNode(el, true).trim();
      if (text) out.push(`${'#'.repeat(Number(tag[1]))} ${text}`);
      continue;
    }
    if (tag === 'UL' || tag === 'OL') {
      const ordered = tag === 'OL';
      const items = Array.from(el.children)
        .filter((li) => li.tagName.toUpperCase() === 'LI')
        .map((li, i) => `${ordered ? `${i + 1}.` : '-'} ${inlineFromNode(li, true).trim()}`)
        .filter((line) => line.length > 2);
      if (items.length) out.push(items.join('\n'));
      continue;
    }
    if (tag === 'PRE') {
      const code = (el.textContent ?? '').replace(/\u00a0/g, ' ').trimEnd();
      if (code) out.push(`\`\`\`\n${code}\n\`\`\``);
      continue;
    }
    const text = inlineFromNode(el, false).trim();
    if (text) out.push(text);
  }
  return out;
}

/** Converts tab-separated plain text (e.g. from Excel or TSV) into a Markdown table when it looks tabular. */
export function tsvToMarkdown(plain: string): string | null {
  const lines = plain.replace(/\r\n?/g, '\n').split('\n').filter((l) => l.trim().length > 0);
  if (lines.length < 2 || !lines.every((l) => l.includes('\t'))) return null;

  const rows = lines.map((l) => l.split('\t').map((c) => c.trim().replace(/(?<!\\)\|/g, '\\|')));
  const colCount = Math.max(...rows.map((r) => r.length));
  if (colCount < 2 || !rows.some((r) => r[0].length > 0)) return null;

  const formatRow = (cells: string[]) => `| ${Array.from({ length: colCount }, (_, i) => cells[i] ?? '').join(' | ')} |`;
  const sep = `| ${Array.from({ length: colCount }, () => '---').join(' | ')} |`;
  const [header, ...body] = rows;
  return [formatRow(header), sep, ...body.map(formatRow)].join('\n');
}

/**
 * Extracts a Markdown table (and any surrounding blocks) from clipboard HTML or TSV plain text.
 * Returns null when the clipboard does not contain a table so normal paste proceeds unchanged.
 */
export function clipboardTableToMarkdown(html: string, plain: string): string | null {
  if (/<table[\s>]/i.test(html) && typeof DOMParser !== 'undefined') {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    if (doc.body.querySelector('table')) {
      const blocks = blocksFromContainer(doc.body);
      if (blocks.length) return blocks.join('\n\n');
    }
  }
  return tsvToMarkdown(plain);
}
