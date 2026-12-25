"use client";
import { useEffect, useState, type FormEvent } from 'react';
import Button from '@/components/ui/Button';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import PageHeader from '@/components/ui/PageHeader';
import { Input, Select } from '@/components/ui/Field';
import { formatDate, label } from '@/components/format';
import { ApiError } from '@/services/http';
import { caseStudySectors, contentInput, editorStatuses, statusSchema, type ContentInput } from '@/services/content.schema';
import type { ContentRecord } from '@/services/api';
import KindForm from './KindForm';
import { SubServiceChecklist, TestimonialTagBox } from './TagChecklist';

/** Two-column CMS editor: product form left, publication settings right; validates before saving and keeps the optimistic version. */
export default function ContentEditor({ initial, canPublish, onSave, onClose, updatedAt, sectorOptions, subServiceOptions, header }: {
  initial: ContentInput; canPublish: boolean; onSave: (value: ContentInput) => Promise<ContentRecord>; onClose?: () => void; updatedAt?: string; sectorOptions?: readonly string[]; subServiceOptions?: readonly { value: string; label: string }[]; header?: { eyebrow: string; title: string };
}) {
  const [input, setInput] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [dirty, setDirty] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [saved, setSaved] = useState(updatedAt);
  const [addingSector, setAddingSector] = useState(false);
  const [customSectors, setCustomSectors] = useState<string[]>([]);
  const availableSectors = Array.from(
    new Set([
      ...(sectorOptions ?? caseStudySectors),
      ...customSectors,
      ...(input.kind === 'case-studies' && input.data.sector ? [input.data.sector] : []),
    ]),
  );
  useEffect(() => { if (!dirty) return; const warn = (e: BeforeUnloadEvent) => e.preventDefault(); window.addEventListener('beforeunload', warn); return () => window.removeEventListener('beforeunload', warn); }, [dirty]);
  function change(next: ContentInput) { setInput(next); setDirty(true); }
  function setSlug(slug: string) { change(input.kind === 'services' ? { ...input, slug, data: { ...input.data, slug } } : { ...input, slug }); }

  async function submit(event?: FormEvent) {
    event?.preventDefault(); setMessage(null);
    const parsed = contentInput.safeParse(input);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path.filter((p) => p !== 'data').join('.') || 'form', i.message])));
      setMessage({ ok: false, text: `Fix the highlighted fields before saving (${parsed.error.issues.length}).` }); return;
    }
    setErrors({}); setPending(true);
    try {
      const record = await onSave(parsed.data);
      setInput((current) => ({ ...current, version: record.version, status: record.status }));
      setSaved(record.updatedAt); setDirty(false); setMessage({ ok: true, text: `Saved version ${record.version} · ${label(record.status)}` });
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) setMessage({ ok: false, text: 'Someone saved a newer version. Reload the record before saving again.' });
      else { if (error instanceof ApiError) setErrors(Object.fromEntries(Object.entries(error.fieldErrors).map(([k, v]) => [k, v[0] ?? 'Invalid']))); setMessage({ ok: false, text: error instanceof Error ? error.message : 'Save failed' }); }
    } finally { setPending(false); }
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { e.preventDefault(); void submit(); } };
    window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key);
  });
  const requestClose = () => { if (!dirty) onClose?.(); else setConfirmDiscard(true); };
  const statuses = statusSchema.options.filter((s) => canPublish || editorStatuses.includes(s) || s === input.status);
  return <>
    {header && <PageHeader eyebrow={header.eyebrow} title={header.title} description={<span className="font-mono">{input.slug}</span>}
      actions={onClose && <Button type="button" variant="secondary" onClick={requestClose}>← Back to list</Button>} />}
    <form onSubmit={submit} noValidate className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
    <fieldset disabled={pending} className="min-w-0 border border-line bg-surface p-4 sm:p-6"><legend className="sr-only">Content</legend><KindForm input={input} onChange={change} errors={errors} /></fieldset>
    <aside className="space-y-4 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:self-start lg:overflow-y-auto lg:pr-1">
      <fieldset disabled={pending} className="space-y-4 border border-line bg-surface p-4 sm:p-5"><legend className="cye-label float-left mb-2 text-muted">Publication</legend>
        <Input label="Slug" required className="font-mono" readOnly={input.version > 0 || input.kind === 'partnership-pages' || input.kind === 'site-copy'} value={input.slug} onChange={(e) => setSlug(e.target.value)} error={errors.slug ?? errors.form}
          hint={input.kind === 'partnership-pages' ? 'The public Partnership page uses the fixed “partnership” slug.' : input.kind === 'site-copy' ? 'The public copy bundle uses the fixed “site” slug.' : input.version > 0 ? 'Slugs are locked after the first save.' : 'Lowercase letters, numbers and hyphens.'} wrapperClass="clear-both" />
        {input.kind === 'case-studies' && (
          <div>
            {addingSector ? (
              <div className="space-y-2">
                <Input
                  label="New sector"
                  maxLength={100}
                  placeholder="e.g. Energy & Utilities"
                  value={input.data.sector}
                  onChange={(e) => change({ ...input, data: { ...input.data, sector: e.target.value } })}
                  error={errors.sector}
                />
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const trimmed = input.data.sector.trim();
                      if (trimmed) {
                        setCustomSectors((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
                        change({ ...input, data: { ...input.data, sector: trimmed } });
                      }
                      setAddingSector(false);
                    }}
                    className="font-mono text-[11px] uppercase tracking-wider text-accent-strong hover:underline"
                  >
                    Done
                  </button>
                  <button
                    type="button"
                    onClick={() => setAddingSector(false)}
                    className="font-mono text-[11px] uppercase tracking-wider text-muted hover:text-ink"
                  >
                    Use existing
                  </button>
                </div>
              </div>
            ) : (
              <Select
                label="Industries"
                value={input.data.sector}
                onChange={(e) => {
                  if (e.target.value === '__new__') {
                    setAddingSector(true);
                    change({ ...input, data: { ...input.data, sector: '' } });
                  } else {
                    change({ ...input, data: { ...input.data, sector: e.target.value } });
                  }
                }}
                error={errors.sector}
                options={[
                  { value: '', label: 'Not specified' },
                  ...availableSectors.map((s) => ({ value: s, label: s })),
                  { value: '__new__', label: '+ Create new sector…' },
                ]}
              />
            )}
          </div>
        )}
        {input.kind === 'case-studies' && (
          <SubServiceChecklist
            label="Sub-service tags"
            hint="Tagged case studies appear on those sub-service pages."
            options={subServiceOptions ?? []}
            selectedValues={input.data.sub_services}
            error={errors.sub_services}
            onChange={(sub_services) => change({ ...input, data: { ...input.data, sub_services } })}
          />
        )}
        {input.kind === 'testimonials' && (
          <TestimonialTagBox
            serviceOptions={subServiceOptions ?? []}
            industryOptions={(sectorOptions ?? []).map((s) => ({ value: s, label: s }))}
            services={input.data.services}
            industries={input.data.industries}
            errors={{ services: errors.services, industries: errors.industries }}
            onServicesChange={(services) => change({ ...input, data: { ...input.data, services } })}
            onIndustriesChange={(industries) => change({ ...input, data: { ...input.data, industries } })}
          />
        )}
        <Select label="Publication status" value={input.status} onChange={(e) => change({ ...input, status: statusSchema.parse(e.target.value) })}
          options={statuses.map((s) => ({ value: s, label: label(s) }))} hint={canPublish ? 'Only Published is public. On hold, Approved and Scheduled stay hidden; no scheduler runs yet.' : 'Content Editors save drafts, put them on hold or send them for review.'} />
        <dl className="grid grid-cols-2 gap-3 border-t border-line pt-4 text-xs"><div><dt className="cye-label text-subtle">Version</dt><dd className="mt-1 font-mono">v{input.version}</dd></div>
          <div><dt className="cye-label text-subtle">Last saved</dt><dd className="mt-1 font-mono">{formatDate(saved, true)}</dd></div></dl>
        <Button type="submit" size="lg" loading={pending} className="w-full">Save record</Button>
        <p role="status" className={`min-h-5 text-sm ${message?.ok ? 'text-success' : 'text-danger'}`}>{message?.text}</p>
        <p className="font-mono text-[11px] text-subtle">{dirty ? '● Unsaved changes' : '○ No unsaved changes'} · {label(input.kind)} · Ctrl/⌘ S</p>
      </fieldset>
    </aside>
    <ConfirmDialog
      open={confirmDiscard}
      title="Discard unsaved changes?"
      confirmLabel="Discard changes"
      onCancel={() => setConfirmDiscard(false)}
      onConfirm={() => {
        setConfirmDiscard(false);
        onClose?.();
      }}
    >
      <p>You have unsaved edits on this record. Leaving now will discard them.</p>
    </ConfirmDialog>
  </form>
  </>;
}
