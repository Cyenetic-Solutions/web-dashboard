"use client";
import { useState } from 'react';
import { Async } from '@/components/ui/States';
import { useAuth } from '@/providers/AuthProvider';
import { useResource } from '@/providers/useResource';
import {
  getNewsletterSettings,
  saveNewsletterSettings,
  type NewsletterNotifyKind,
} from '@/services/crm';

const PUBLISH_OPTIONS: { kind: NewsletterNotifyKind; label: string; detail: string }[] = [
  { kind: 'case-studies', label: 'Case studies', detail: 'Send email when a new case study is published.' },
  { kind: 'posts', label: 'Blogs', detail: 'Send email when a new blog article is published.' },
  { kind: 'webinars', label: 'Webinars', detail: 'Send email when a new webinar session is published.' },
  { kind: 'cyber-news', label: 'Cyber news', detail: 'Send email when a cyber news advisory is published.' },
];

/** Lets admins choose which newly published content types email confirmed newsletter subscribers. */
export default function NewsletterSettingsCard({ onSaved }: { onSaved?: (message: string) => void }) {
  const { call, can } = useAuth();
  const state = useResource(getNewsletterSettings, 'newsletter-settings');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const canWrite = can('crm:write');

  async function toggleKind(kind: NewsletterNotifyKind, current: NewsletterNotifyKind[]) {
    if (!canWrite || saving) return;
    const next = current.includes(kind) ? current.filter((k) => k !== kind) : [...current, kind];
    const previous = state.data;
    state.setData(() => next);
    setSaving(true);
    setError('');
    try {
      const saved = await call((t) => saveNewsletterSettings(next, t));
      state.setData(() => saved);
      onSaved?.('Newsletter publish notification settings updated.');
    } catch (err) {
      state.setData(() => previous);
      setError(err instanceof Error ? err.message : 'Could not save notification settings.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section aria-label="Publish email notifications" className="mb-6 border border-line bg-surface p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-sans text-sm font-semibold text-ink">Auto-email subscribers on publish</h2>
          <p className="text-xs text-muted">
            Select which content types automatically email confirmed subscribers when first published. Updating already-published items does not re-send.
          </p>
        </div>
        {saving && <span className="font-mono text-[11px] uppercase tracking-wider text-accent">Saving…</span>}
      </div>
      {error && <p role="alert" className="mb-3 text-xs text-danger">{error}</p>}
      <Async state={state} module="Newsletter settings" rows={2}>
        {(selected) => (
          <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
            {PUBLISH_OPTIONS.map((opt) => {
              const checked = selected.includes(opt.kind);
              return (
                <label
                  key={opt.kind}
                  className={`flex items-start gap-2.5 border p-3 transition-colors ${
                    canWrite ? 'cursor-pointer hover:border-line-strong' : 'opacity-75'
                  } ${checked ? 'border-accent bg-surface-2' : 'border-line bg-surface'}`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={!canWrite || saving}
                    onChange={() => void toggleKind(opt.kind, selected)}
                    className="mt-0.5 h-4 w-4 accent-[#ff5c00]"
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-ink">{opt.label}</span>
                    <span className="mt-0.5 block text-xs text-muted">{opt.detail}</span>
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </Async>
    </section>
  );
}
