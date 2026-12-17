"use client";
import { useRef, useState } from 'react';
import Button from '@/components/ui/Button';
import UploadProgress from '@/components/ui/UploadProgress';
import { useAuth } from '@/providers/AuthProvider';
import { purposes, uploadMedia, validateMediaFile, type MediaAsset, type UploadStage } from '@/services/media';
import { label } from '@/components/format';

/** File picker that validates whitelisted file types/sizes and uploads through the API with progress. */
export default function MediaUpload({ onUploaded }: { onUploaded: (asset: MediaAsset) => void }) {
  const { call } = useAuth();
  const input = useRef<HTMLInputElement>(null);
  const [purpose, setPurpose] = useState<(typeof purposes)[number]>('blog-cover');
  const [status, setStatus] = useState<{ stage: UploadStage; percent: number } | null>(null);
  const [error, setError] = useState('');

  async function upload(file: File) {
    setError('');
    const validationError = validateMediaFile(file, purpose);
    if (validationError) {
      setError(validationError);
      if (input.current) input.current.value = '';
      return;
    }
    setStatus({ stage: 'uploading', percent: 0 });
    try {
      const asset = await call((token) =>
        uploadMedia(
          file,
          purpose,
          token,
          (fraction) => setStatus((prev) => ({ stage: prev?.stage ?? 'uploading', percent: Math.round(fraction * 100) })),
          (stage) => setStatus((prev) => ({ stage, percent: stage === 'validating' ? 100 : (prev?.percent ?? 0) })),
        ),
      );
      onUploaded(asset);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setStatus(null);
      if (input.current) input.current.value = '';
    }
  }

  return (
    <div className="flex flex-col gap-2 sm:items-end">
      <div className="flex gap-2">
        <select aria-label="Upload purpose" value={purpose} onChange={(e) => setPurpose(purposes.find((p) => p === e.target.value) ?? 'blog-cover')} className="min-h-11 border border-line bg-surface-2 px-2 text-sm">
          {purposes.map((p) => <option key={p} value={p}>{label(p.replace('-', '_'))}</option>)}
        </select>
        <Button type="button" onClick={() => input.current?.click()} loading={status !== null}>
          {status ? (status.stage === 'validating' ? 'Validating...' : `Uploading ${status.percent}%`) : 'Upload file'}
        </Button>
        <input ref={input} type="file" hidden accept="image/png,image/jpeg,image/webp,application/pdf,video/mp4,video/webm" onChange={(e) => { const f = e.target.files?.[0]; if (f) void upload(f); }} />
      </div>
      {status && <UploadProgress stage={status.stage} percent={status.percent} className="w-full sm:w-64" />}
      {error && <p role="alert" className="text-xs text-danger">{error}</p>}
    </div>
  );
}
