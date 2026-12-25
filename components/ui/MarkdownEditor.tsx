"use client";
import { useEffect, useRef, useState, type ClipboardEvent, type DragEvent, type KeyboardEvent } from 'react';
import Markdown from '../Markdown';
import { Field, controlClass } from './Field';
import { TABLE_TEMPLATE, clipboardTableToMarkdown } from './markdownTable';

type Snapshot = { value: string; start: number; end: number };
type EditOp = 'type' | 'delete' | 'other';
type Edit = { before: string; after?: string; placeholder?: string; line?: boolean };
const tools: readonly (Edit & { label: string; icon: string; key?: string })[] = [
  { label: 'Bold', icon: 'B', before: '**', after: '**', placeholder: 'bold text', key: 'b' },
  { label: 'Italic', icon: 'I', before: '_', after: '_', placeholder: 'italic text', key: 'i' },
  { label: 'Strikethrough', icon: 'S', before: '~~', after: '~~', placeholder: 'struck text' },
  { label: 'Heading', icon: 'H2', before: '## ', line: true, placeholder: 'Heading' },
  { label: 'Subheading', icon: 'H3', before: '### ', line: true, placeholder: 'Subheading' },
  { label: 'Quote', icon: '❝', before: '> ', line: true, placeholder: 'Quote' },
  { label: 'Bulleted list', icon: '•', before: '- ', line: true, placeholder: 'List item' },
  { label: 'Numbered list', icon: '1.', before: '1. ', line: true, placeholder: 'List item' },
  { label: 'Inline code', icon: '</>', before: '`', after: '`', placeholder: 'code' },
  { label: 'Code block', icon: '{ }', before: '\n```\n', after: '\n```\n', placeholder: 'code' },
  { label: 'Link', icon: '🔗', before: '[', after: '](https://)', placeholder: 'link text', key: 'k' },
  { label: 'Divider', icon: '—', before: '\n---\n', line: true },
];

/** Result of an image upload: the public URL and the alt text to embed. */
export interface UploadedImage { url: string; alt: string }
/** Result of a document upload: the public URL and the display title to embed. */
export interface UploadedDocument { url: string; title: string }

/**
 * Markdown writing surface with a formatting toolbar, keyboard shortcuts (Ctrl/⌘ B, I, K), table insert & Word paste,
 * image & PDF document insert by upload, paste or drop, Write/Preview modes and word count. Stores plain Markdown.
 */
export default function MarkdownEditor({ label, ariaLabel, value, onChange, error, hint, required, rows = 18, onImage, onDocument }: {
  label: string; ariaLabel?: string; value: string; onChange: (value: string) => void; error?: string; hint?: string; required?: boolean; rows?: number;
  onImage?: (file: File) => Promise<UploadedImage>;
  onDocument?: (file: File) => Promise<UploadedDocument>;
}) {
  const area = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const docPicker = useRef<HTMLInputElement>(null);
  const history = useRef<{ stack: Snapshot[]; index: number; lastOp: EditOp }>({
    stack: [{ value, start: 0, end: 0 }],
    index: 0,
    lastOp: 'other',
  });
  const [histFlags, setHistFlags] = useState({ undo: false, redo: false });
  const [mode, setMode] = useState<'write' | 'preview'>('write');
  const [busy, setBusy] = useState<'image' | 'document' | null>(null);
  const [problem, setProblem] = useState('');
  const [color, setColor] = useState('#FF5C00');
  const words = value.trim().split(/\s+/).filter(Boolean).length;

  useEffect(() => {
    const h = history.current;
    if (h.stack[h.index]?.value !== value) {
      history.current = { stack: [{ value, start: 0, end: 0 }], index: 0, lastOp: 'other' };
      setHistFlags({ undo: false, redo: false });
    }
  }, [value]);

  function syncFlags() {
    const h = history.current;
    setHistFlags({ undo: h.index > 0, redo: h.index < h.stack.length - 1 });
  }

  function commit(next: string, start: number, end: number, op: EditOp = 'other') {
    const h = history.current;
    const current = h.stack[h.index];
    if (current && current.value === next) return;
    const coalesceType =
      op === 'type' &&
      current &&
      next.length === current.value.length + 1 &&
      !/\s/.test(next[start - 1] ?? '');
    if (op !== 'other' && h.lastOp === op && h.index === h.stack.length - 1 && (op === 'delete' || coalesceType)) {
      h.stack[h.index] = { value: next, start, end };
    } else {
      h.stack = h.stack.slice(0, h.index + 1);
      h.stack.push({ value: next, start, end });
      if (h.stack.length > 100) h.stack.shift();
      h.index = h.stack.length - 1;
    }
    h.lastOp = op;
    syncFlags();
    onChange(next);
  }

  function restore(delta: -1 | 1) {
    const h = history.current;
    const nextIndex = h.index + delta;
    if (nextIndex < 0 || nextIndex >= h.stack.length) return;
    h.index = nextIndex;
    h.lastOp = 'other';
    const snap = h.stack[nextIndex];
    syncFlags();
    onChange(snap.value);
    requestAnimationFrame(() => { area.current?.focus(); area.current?.setSelectionRange(snap.start, snap.end); });
  }

  function apply({ before, after = '', placeholder = '', line }: Edit) {
    const el = area.current; if (!el) return;
    let start = el.selectionStart;
    const end = el.selectionEnd;
    if (line) { while (start > 0 && value[start - 1] !== '\n') start--; }
    const picked = value.slice(start, end) || placeholder;
    const body = line ? picked.split('\n').map((l) => before + l).join('\n') : before + picked + after;
    const from = start + before.length;
    const next = value.slice(0, start) + body + value.slice(end);
    commit(next, from, from + picked.length);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(from, from + picked.length); });
  }
  function applyColor(hex: string) {
    apply({ before: `{color:${hex}}`, after: '{/color}', placeholder: 'colored text' });
  }
  function pickColor(hex: string) {
    setColor(hex);
    const el = area.current;
    if (el && el.selectionStart !== el.selectionEnd) applyColor(hex);
  }
  function insert(snippet: string) {
    const el = area.current;
    const start = el ? el.selectionStart : value.length;
    const end = el ? el.selectionEnd : value.length;
    const padBefore = start > 0 && value[start - 1] !== '\n' ? '\n\n' : start > 1 && value[start - 2] !== '\n' ? '\n' : '';
    const padAfter = end < value.length && value[end] !== '\n' ? '\n\n' : '\n';
    const cursor = start + padBefore.length + snippet.length;
    commit(value.slice(0, start) + padBefore + snippet + padAfter + value.slice(end), cursor, cursor);
    requestAnimationFrame(() => { el?.focus(); el?.setSelectionRange(cursor, cursor); });
  }
  async function upload(file: File) {
    if (!onImage) return;
    setProblem(''); setBusy('image');
    try { const image = await onImage(file); insert(`![${image.alt.replace(/[[\]]/g, '')}](${image.url})`); }
    catch (err) { setProblem(err instanceof Error ? err.message : 'Image upload failed'); }
    finally { setBusy(null); if (picker.current) picker.current.value = ''; }
  }
  async function uploadDocument(file: File) {
    if (!onDocument) return;
    setProblem(''); setBusy('document');
    try { const doc = await onDocument(file); insert(`[doc:${doc.title.replace(/[[\]]/g, '')}](${doc.url})`); }
    catch (err) { setProblem(err instanceof Error ? err.message : 'Document upload failed'); }
    finally { setBusy(null); if (docPicker.current) docPicker.current.value = ''; }
  }
  function key(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (!(event.metaKey || event.ctrlKey)) return;
    const k = event.key.toLowerCase();
    if (k === 'z') { event.preventDefault(); restore(event.shiftKey ? 1 : -1); return; }
    if (k === 'y') { event.preventDefault(); restore(1); return; }
    const tool = tools.find((t) => t.key === k);
    if (tool) { event.preventDefault(); apply(tool); }
  }
  const imageFrom = (files: FileList | null) => Array.from(files ?? []).find((f) => f.type.startsWith('image/'));
  const pdfFrom = (files: FileList | null) => Array.from(files ?? []).find((f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf'));
  function paste(event: ClipboardEvent<HTMLTextAreaElement>) {
    const table = clipboardTableToMarkdown(event.clipboardData.getData('text/html'), event.clipboardData.getData('text/plain'));
    if (table) { event.preventDefault(); insert(table); return; }
    const file = imageFrom(event.clipboardData.files);
    if (file && onImage) { event.preventDefault(); void upload(file); return; }
    const pdf = pdfFrom(event.clipboardData.files);
    if (pdf && onDocument) { event.preventDefault(); void uploadDocument(pdf); }
  }
  function drop(event: DragEvent<HTMLTextAreaElement>) {
    const file = imageFrom(event.dataTransfer.files);
    if (file && onImage) { event.preventDefault(); void upload(file); return; }
    const pdf = pdfFrom(event.dataTransfer.files);
    if (pdf && onDocument) { event.preventDefault(); void uploadDocument(pdf); }
  }

  const tab = (value: 'write' | 'preview', text: string) => <button type="button" role="tab" aria-selected={mode === value} onClick={() => setMode(value)}
    className="min-h-9 px-3 font-mono text-[11px] uppercase tracking-wider text-muted aria-selected:bg-accent aria-selected:text-cye-black">{text}</button>;
  const status = `${words} words · about ${Math.max(1, Math.round(words / 200))} min read${busy ? ` · uploading ${busy}…` : ''}`;
  return <Field label={label} required={required} error={error ?? (problem || undefined)} hint={<span className="font-mono">{hint ? `${hint} · ` : ''}{status}</span>}>{(id, d) => <div className="border border-line focus-within:border-accent">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface-2 p-1">
      <div role="toolbar" aria-label={`${label} formatting`} className="flex flex-wrap gap-0.5">
        <button type="button" aria-label="Undo" title="Undo (Ctrl/⌘ Z)" disabled={mode === 'preview' || !histFlags.undo}
          onClick={() => restore(-1)} className="grid min-h-9 min-w-8 place-items-center px-1.5 font-mono text-xs hover:bg-surface-3 hover:text-accent-strong disabled:opacity-40">↶</button>
        <button type="button" aria-label="Redo" title="Redo (Ctrl/⌘ Shift Z)" disabled={mode === 'preview' || !histFlags.redo}
          onClick={() => restore(1)} className="grid min-h-9 min-w-8 place-items-center px-1.5 font-mono text-xs hover:bg-surface-3 hover:text-accent-strong disabled:opacity-40">↷</button>
        {tools.map((t) => <button key={t.label} type="button" title={t.key ? `${t.label} (Ctrl/⌘ ${t.key.toUpperCase()})` : t.label} aria-label={t.label} disabled={mode === 'preview'}
          onClick={() => apply(t)} className="grid min-h-9 min-w-9 place-items-center px-1.5 font-mono text-xs hover:bg-surface-3 hover:text-accent-strong disabled:opacity-40">{t.icon}</button>)}
        <div className="flex items-center">
          <button type="button" aria-label="Text color" title={`Apply text color (${color})`} disabled={mode === 'preview'}
            onClick={() => applyColor(color)} className="grid min-h-9 min-w-8 place-items-center px-1.5 font-mono text-xs font-bold hover:bg-surface-3 disabled:opacity-40">
            <span className="border-b-2 leading-none" style={{ borderColor: color }}>A</span>
          </button>
          <input type="color" aria-label="Pick text color" title="Pick text color" disabled={mode === 'preview'} value={color}
            onChange={(e) => pickColor(e.target.value)} className="h-9 w-6 cursor-pointer border-0 bg-transparent p-0.5 disabled:opacity-40" />
        </div>
        <button type="button" aria-label="Insert table" title="Insert table (or paste from Word)" disabled={mode === 'preview'}
          onClick={() => insert(TABLE_TEMPLATE)} className="grid min-h-9 place-items-center px-2 font-mono text-xs hover:bg-surface-3 hover:text-accent-strong disabled:opacity-40">⊞ Table</button>
        {onImage && <button type="button" aria-label="Insert image" title="Insert image (or paste / drop one)" disabled={mode === 'preview' || busy !== null}
          onClick={() => picker.current?.click()} className="grid min-h-9 place-items-center px-2 font-mono text-xs hover:bg-surface-3 hover:text-accent-strong disabled:opacity-40">▣ Image</button>}
        {onImage && <input ref={picker} type="file" hidden accept="image/png,image/jpeg,image/webp" onChange={(e) => { const f = imageFrom(e.target.files); if (f) void upload(f); }} />}
        {onDocument && <button type="button" aria-label="Insert document" title="Insert PDF document (or paste / drop one)" disabled={mode === 'preview' || busy !== null}
          onClick={() => docPicker.current?.click()} className="grid min-h-9 place-items-center px-2 font-mono text-xs hover:bg-surface-3 hover:text-accent-strong disabled:opacity-40">▤ PDF</button>}
        {onDocument && <input ref={docPicker} type="file" hidden accept="application/pdf,.pdf" onChange={(e) => { const f = pdfFrom(e.target.files); if (f) void uploadDocument(f); }} />}
      </div>
      <div role="tablist" aria-label={`${label} mode`} className="flex border border-line-strong">{tab('write', 'Write')}{tab('preview', 'Preview')}</div>
    </div>
    {mode === 'write'
      ? <textarea ref={area} id={id} aria-label={ariaLabel} aria-describedby={d} aria-invalid={!!error || undefined} rows={rows} spellCheck value={value}
        onChange={(e) => { const next = e.target.value; commit(next, e.target.selectionStart, e.target.selectionEnd, next.length < value.length ? 'delete' : 'type'); }}
        onKeyDown={key} onPaste={paste} onDrop={drop} className={`${controlClass} border-0 font-mono text-[13px] leading-6`} />
      : <div id={id} tabIndex={0} aria-label={`${label} preview`} className="min-h-64 bg-surface p-5">{value.trim() ? <Markdown source={value} /> : <p className="text-sm text-subtle">Nothing to preview yet.</p>}</div>}
  </div>}</Field>;
}
