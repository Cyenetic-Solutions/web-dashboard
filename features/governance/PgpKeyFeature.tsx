"use client";
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Button from '@/components/ui/Button';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { Input } from '@/components/ui/Field';
import PageHeader from '@/components/ui/PageHeader';
import { ErrorState, Skeleton } from '@/components/ui/States';
import { formatDate } from '@/components/format';
import { useAuth } from '@/providers/AuthProvider';
import { deletePgpKey, generatePgpKeyPair, getPgpKey, type GeneratedPgpKeyPair, type PgpKeyRecord } from '@/services/pgp';

function downloadText(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/** Governance page to generate an OpenPGP keypair, publish the public key to /pgp.txt, or delete it. */
export default function PgpKeyFeature() {
  const { call } = useAuth();
  const [record, setRecord] = useState<PgpKeyRecord | null | undefined>(undefined);
  const [generated, setGenerated] = useState<GeneratedPgpKeyPair | null>(null);
  const [name, setName] = useState('Cyenetic Solutions Ltd.');
  const [email, setEmail] = useState('info@cyenetic.com');
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState<'public' | 'private' | null>(null);

  const load = useCallback(async (signal?: AbortSignal) => {
    setError('');
    try {
      setRecord(await call((token) => getPgpKey(token, signal)));
    } catch (err) {
      if ((err as Error).name !== 'AbortError') setError(err instanceof Error ? err.message : 'Failed to load PGP key');
    }
  }, [call]);

  useEffect(() => {
    const c = new AbortController();
    void (async () => {
      try {
        const data = await call((token) => getPgpKey(token, c.signal));
        setError('');
        setRecord(data);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') setError(err instanceof Error ? err.message : 'Failed to load PGP key');
      }
    })();
    return () => c.abort();
  }, [call]);

  async function handleGenerate(event: FormEvent) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const pair = await call((token) => generatePgpKeyPair({ name: name.trim(), email: email.trim() }, token));
      setGenerated(pair);
      setRecord({
        publicKey: pair.publicKey,
        fingerprint: pair.fingerprint,
        userId: pair.userId,
        createdAt: pair.createdAt,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate PGP keypair');
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    setError('');
    setBusy(true);
    try {
      await call((token) => deletePgpKey(token));
      setRecord(null);
      setGenerated(null);
      setConfirmDelete(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete PGP key');
    } finally {
      setBusy(false);
    }
  }

  async function copyKey(kind: 'public' | 'private', value: string) {
    await navigator.clipboard.writeText(value);
    setCopied(kind);
    setTimeout(() => setCopied((prev) => (prev === kind ? null : prev)), 2000);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Governance"
        title="PGP keypair"
        description="Generate an RSA-2048 OpenPGP keypair to publish your public key at /pgp.txt. Deleting the public key hides the Download PGP Key button on the public website."
      />

      {error && <ErrorState error={error} onRetry={() => void load()} />}
      {record === undefined && !error && <Skeleton />}

      {record !== undefined && (
        <>
          <form onSubmit={handleGenerate} className="space-y-4 border border-line bg-surface p-5">
            <div>
              <h2 className="text-base font-semibold">Generate new PGP keypair</h2>
              <p className="mt-1 text-xs text-muted">
                Generates a new RSA-2048 keypair, publishes the public key to the website immediately, and shows the private key once for you to save offline.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Key owner name" required value={name} onChange={(e) => setName(e.target.value)} />
              <Input label="Key owner email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <Button type="submit" loading={busy}>
              {record ? 'Rotate & generate new keypair' : 'Generate PGP keypair'}
            </Button>
          </form>

          {generated && (
            <section className="space-y-3 border border-accent bg-accent/5 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-accent-strong">
                    Save your private key now
                  </h2>
                  <p className="text-xs text-muted">
                    The private key is never stored on the server and will not be shown again after you leave this page.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="secondary" size="sm" onClick={() => void copyKey('private', generated.privateKey)}>
                    {copied === 'private' ? 'Copied' : 'Copy private key'}
                  </Button>
                  <Button type="button" size="sm" onClick={() => downloadText(`cyenetic-private-${generated.fingerprint.slice(-8)}.asc`, generated.privateKey)}>
                    Download private key (.asc)
                  </Button>
                </div>
              </div>
              <pre className="max-h-56 overflow-auto border border-line bg-surface p-3 font-mono text-xs leading-5">
                {generated.privateKey}
              </pre>
            </section>
          )}

          {record ? (
            <section className="space-y-4 border border-line bg-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <span className="inline-block border border-accent/40 bg-accent/10 px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-accent-strong">
                    Published on /pgp.txt
                  </span>
                  <h2 className="text-base font-semibold">{record.userId}</h2>
                  <p className="font-mono text-xs text-muted">
                    Fingerprint: <span className="text-ink">{record.fingerprint}</span> · Created {formatDate(record.createdAt)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="secondary" size="sm" onClick={() => void copyKey('public', record.publicKey)}>
                    {copied === 'public' ? 'Copied' : 'Copy public key'}
                  </Button>
                  <Button type="button" variant="secondary" size="sm" onClick={() => downloadText('pgp.txt', record.publicKey)}>
                    Download public key
                  </Button>
                  <Button type="button" variant="danger" size="sm" onClick={() => setConfirmDelete(true)} disabled={busy}>
                    Delete public key
                  </Button>
                </div>
              </div>
              <pre className="max-h-64 overflow-auto border border-line bg-surface-2 p-3 font-mono text-xs leading-5">
                {record.publicKey}
              </pre>
            </section>
          ) : (
            <section className="border border-line bg-surface p-5 text-sm text-muted">
              No active PGP public key. The <span className="font-mono text-ink">Download PGP Key</span> button is currently hidden on the public website.
            </section>
          )}
        </>
      )}

      <ConfirmDialog
        open={confirmDelete}
        title="Delete public PGP key?"
        confirmLabel="Delete public key"
        pending={busy}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => void handleDelete()}
      >
        This removes the published key from /pgp.txt and hides the Download PGP Key button on the public website until you generate a new keypair.
      </ConfirmDialog>
    </div>
  );
}
