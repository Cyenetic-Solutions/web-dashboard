"use client";
import { useState, type FormEvent } from 'react';
import Button from '@/components/ui/Button';
import { Pill } from '@/components/ui/Badge';
import { controlClass } from '@/components/ui/Field';
import { Async } from '@/components/ui/States';
import { useAuth } from '@/providers/AuthProvider';
import { useResource } from '@/providers/useResource';
import { addBlockedEmailDomain, getBlockedEmailDomains, removeBlockedEmailDomain } from '@/services/media';

type DomainCategory = 'all' | 'custom' | 'consumer' | 'disposable';

/** Displays consumer, disposable, and admin-added email domains blocked from gated downloads. */
export default function BlockedDomainsDrawer() {
  const { call } = useAuth();
  const state = useResource((token, signal) => getBlockedEmailDomains(token, signal), 'blocked-email-domains');
  const [domainInput, setDomainInput] = useState('');
  const [filter, setFilter] = useState('');
  const [category, setCategory] = useState<DomainCategory>('all');
  const [submitting, setSubmitting] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  async function handleAdd(event: FormEvent) {
    event.preventDefault();
    const trimmed = domainInput.trim();
    if (!trimmed || submitting) return;
    setError('');
    setStatus('');
    setSubmitting(true);
    try {
      const updated = await call((token) => addBlockedEmailDomain(trimmed, token));
      state.setData(() => updated);
      setDomainInput('');
      setStatus('Domain added to download blocklist.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add domain.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRemove(domain: string) {
    setError('');
    setStatus('');
    setRemoving(domain);
    try {
      const updated = await call((token) => removeBlockedEmailDomain(domain, token));
      state.setData(() => updated);
      setStatus(`Removed ${domain}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not remove domain.');
    } finally {
      setRemoving(null);
    }
  }

  return (
    <div className="space-y-5">
      <p className="text-xs leading-relaxed text-muted">
        Gated downloads and public intake forms require a corporate email address. Any email on the domains below (or their subdomains), domains matching blocked temp-mail keywords, or domains without valid MX records are rejected.
      </p>

      <form onSubmit={handleAdd} className="space-y-2 border border-line bg-surface-2 p-3">
        <label htmlFor="blocked-domain-input" className="block font-mono text-[11px] uppercase tracking-wider text-subtle">
          Add blocked domain
        </label>
        <div className="flex gap-2">
          <input
            id="blocked-domain-input"
            type="text"
            value={domainInput}
            onChange={(e) => setDomainInput(e.target.value)}
            placeholder="example.com or user@example.com"
            className={controlClass}
          />
          <Button type="submit" disabled={!domainInput.trim() || submitting}>
            {submitting ? 'Adding…' : 'Block'}
          </Button>
        </div>
        {error && <p role="alert" className="font-mono text-xs text-danger">{error}</p>}
        {status && <p role="status" className="font-mono text-xs text-accent">{status}</p>}
      </form>

      <Async state={state} module="Blocked email domains">
        {(policy) => {
          const needle = filter.trim().toLowerCase();
          const entries = [
            ...policy.customBlockedDomains.map((domain) => ({ domain, type: 'custom' as const })),
            ...policy.consumerDomains.map((domain) => ({ domain, type: 'consumer' as const })),
            ...policy.disposableDomains.map((domain) => ({ domain, type: 'disposable' as const })),
          ].filter((item) => (category === 'all' || item.type === category) && (!needle || item.domain.includes(needle)));

          return (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2 text-xs">
                <Pill tone="warning">Custom: {policy.customBlockedDomains.length}</Pill>
                <Pill tone="neutral">Consumer: {policy.consumerDomains.length}</Pill>
                <Pill tone="danger">Disposable: {policy.disposableDomains.length}</Pill>
              </div>

              <div className="grid gap-2 sm:grid-cols-[140px_1fr]">
                <select aria-label="Filter domain category" value={category} onChange={(e) => setCategory(e.target.value as DomainCategory)} className={controlClass}>
                  <option value="all">All types</option>
                  <option value="custom">Custom</option>
                  <option value="consumer">Consumer</option>
                  <option value="disposable">Disposable</option>
                </select>
                <input
                  type="search"
                  aria-label="Search blocked domains"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder="Filter domains (e.g. gmail, mailinator)"
                  className={controlClass}
                />
              </div>

              <div className="max-h-72 overflow-y-auto border border-line">
                {entries.length === 0 ? (
                  <p className="p-3 text-xs text-muted">No matching blocked domains.</p>
                ) : (
                  <ul className="divide-y divide-line">
                    {entries.map(({ domain, type }) => (
                      <li key={`${type}-${domain}`} className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                        <span className="font-mono text-ink">{domain}</span>
                        <div className="flex items-center gap-2">
                          <Pill tone={type === 'custom' ? 'warning' : type === 'disposable' ? 'danger' : 'neutral'}>{type}</Pill>
                          {type === 'custom' && (
                            <button
                              type="button"
                              onClick={() => handleRemove(domain)}
                              disabled={removing === domain}
                              className="font-mono text-[11px] text-subtle hover:text-danger disabled:opacity-50"
                            >
                              {removing === domain ? 'Removing…' : 'Remove'}
                            </button>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="border-t border-line pt-3">
                <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-subtle">
                  Blocked domain keywords ({policy.tempKeywords.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {policy.tempKeywords.map((kw) => (
                    <span key={kw} className="border border-line bg-surface-2 px-2 py-0.5 font-mono text-[11px] text-muted">
                      *{kw}*
                    </span>
                  ))}
                </div>
              </div>
            </div>
          );
        }}
      </Async>
    </div>
  );
}
