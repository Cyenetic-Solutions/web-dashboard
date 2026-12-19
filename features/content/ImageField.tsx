"use client";
/* eslint-disable @next/next/no-img-element -- previews show editor-supplied https URLs; next/image would need every host allow-listed. */
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import Button from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import UploadProgress from '@/components/ui/UploadProgress';
import type { UploadedImage } from '@/components/ui/MarkdownEditor';
import { useAuth } from '@/providers/AuthProvider';
import { ApiError } from '@/services/http';
import { uploadMedia, type purposes, type UploadStage } from '@/services/media';
import { isImageUrl, type ImageRef } from '@/services/content.schema';

const types = ['image/jpeg', 'image/png', 'image/webp'];
/** Client-side size ceiling; the API re-checks type (magic bytes) and size. */
export const maxImageBytes = 5 * 1024 * 1024;
/** Client-side PDF size ceiling matching the API's report-pdf limit. */
export const maxPdfBytes = 50 * 1024 * 1024;

type Purpose = (typeof purposes)[number];
type UploadCallbacks = {
  onProgress?: (fraction: number) => void;
  onStage?: (stage: UploadStage) => void;
};
type Uploader = (file: File, purpose: Purpose, callbacks?: UploadCallbacks) => Promise<UploadedImage>;
type PdfUploader = (file: File, onProgress: (fraction: number) => void, onStage?: (stage: UploadStage) => void) => Promise<string>;
const UploadContext = createContext<Uploader>(async () => { throw new Error('Image upload is not available here. Paste an https image URL instead.'); });
const PdfUploadContext = createContext<PdfUploader>(async () => { throw new Error('PDF upload is not available here. Paste a public PDF URL instead.'); });

/** Supplies the signed-in media uploader to every image and PDF control in the content editors. */
export function ImageUploadProvider({ children }: { children: ReactNode }) {
  const { call } = useAuth();
  const upload = useCallback<Uploader>(async (file, purpose, callbacks) => {
    try {
      const asset = await call((token) => uploadMedia(file, purpose, token, callbacks?.onProgress ?? (() => undefined), callbacks?.onStage));
      if (!asset.url || !isImageUrl(asset.url)) throw new Error('The API stored the image but returned no public https URL.');
      return { url: asset.url, alt: asset.altText ?? file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ') };
    } catch (error) {
      if (error instanceof ApiError && (error.unavailable || error.status === 0)) throw new Error('Image upload is not connected to the API yet. Paste an https image URL instead.');
      throw error;
    }
  }, [call]);
  const uploadPdf = useCallback<PdfUploader>(async (file, onProgress, onStage) => {
    try {
      const asset = await call((token) => uploadMedia(file, 'report-pdf', token, onProgress, onStage));
      if (!asset.url) throw new Error('The API stored the PDF but returned no public URL.');
      return asset.url;
    } catch (error) {
      if (error instanceof ApiError && (error.unavailable || error.status === 0)) throw new Error('PDF upload is not connected to the API yet. Paste a public PDF URL instead.');
      throw error;
    }
  }, [call]);
  return (
    <UploadContext.Provider value={upload}>
      <PdfUploadContext.Provider value={uploadPdf}>{children}</PdfUploadContext.Provider>
    </UploadContext.Provider>
  );
}

/** Validates type and size, then uploads a public image and returns its URL; refuses anything the API cannot serve publicly. */
export function useImageUpload(purpose: Purpose, maxBytes = maxImageBytes) {
  const upload = useContext(UploadContext);
  return async (file: File, callbacks?: UploadCallbacks): Promise<UploadedImage> => {
    if (!types.includes(file.type)) throw new Error('Use a JPG, PNG or WebP image.');
    if (file.size > maxBytes) throw new Error(`Images must be ${Math.round(maxBytes / 1048576)} MB or smaller.`);
    return upload(file, purpose, callbacks);
  };
}

/** Validates PDF type and size, then uploads it to the public report-pdf bucket and returns its URL. */
export function usePdfUpload(maxBytes = maxPdfBytes) {
  const upload = useContext(PdfUploadContext);
  return async (file: File, onProgress: (fraction: number) => void = () => undefined, onStage?: (stage: UploadStage) => void): Promise<string> => {
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) throw new Error('Use a PDF file (.pdf).');
    if (file.size > maxBytes) throw new Error(`PDFs must be ${Math.round(maxBytes / 1048576)} MB or smaller.`);
    return upload(file, onProgress, onStage);
  };
}

/** Image picker: upload or paste an https URL, preview it and require alt text. Emits null when cleared. */
export default function ImageField({ label, value, onChange, purpose, errors, prefix, hint, maxBytes, aspect = 'video' }: {
  label: string; value: ImageRef | null; onChange: (value: ImageRef | null) => void; purpose: Purpose;
  errors: Partial<Record<string, string>>; prefix: string; hint?: string; maxBytes?: number; aspect?: 'video' | 'square';
}) {
  const upload = useImageUpload(purpose, maxBytes);
  const picker = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<{ stage: UploadStage; percent: number } | null>(null);
  const [problem, setProblem] = useState('');
  async function pick(file: File) {
    setProblem('');
    setStatus({ stage: 'uploading', percent: 0 });
    try {
      const image = await upload(file, {
        onProgress: (fraction) => setStatus((prev) => ({ stage: prev?.stage ?? 'uploading', percent: Math.round(fraction * 100) })),
        onStage: (stage) => setStatus((prev) => ({ stage, percent: stage === 'validating' ? 100 : (prev?.percent ?? 0) })),
      });
      onChange({ url: image.url, alt: value?.alt || image.alt });
    } catch (err) {
      setProblem(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setStatus(null);
      if (picker.current) picker.current.value = '';
    }
  }
  return <fieldset className="min-w-0 space-y-3 border border-line bg-surface-2 p-4">
    <legend className="px-1 text-sm font-medium">{label}</legend>
    <div className="grid gap-4 sm:grid-cols-[160px_minmax(0,1fr)]">
      <div className={`grid ${aspect === 'square' ? 'aspect-square' : 'aspect-video'} place-items-center overflow-hidden border border-dashed border-line-strong bg-surface`}
        onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) void pick(f); }}>
        {value?.url ? <img src={value.url} alt={value.alt} className="max-h-full max-w-full object-contain" /> : <span className="p-2 text-center font-mono text-[11px] text-subtle">Drop image</span>}
      </div>
      <div className="min-w-0 space-y-3">
        <Input label="Image URL" type="url" placeholder="https://" value={value?.url ?? ''} error={errors[`${prefix}.url`]}
          onChange={(e) => { const url = e.target.value.trim(); onChange(url ? { url, alt: value?.alt ?? '' } : null); }} />
        <Input label="Alt text" required={!!value} disabled={!value} maxLength={200} value={value?.alt ?? ''} error={errors[`${prefix}.alt`]}
          onChange={(e) => value && onChange({ ...value, alt: e.target.value })} hint="Describe the image for screen readers." />
      </div>
    </div>
    <div className="flex flex-wrap items-center gap-2">
      <Button type="button" variant="secondary" size="sm" loading={status !== null} onClick={() => picker.current?.click()}>
        {status ? (status.stage === 'validating' ? 'Validating...' : `Uploading ${status.percent}%`) : 'Upload image'}
      </Button>
      {value && <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)}>Remove image</Button>}
      <span className="text-xs text-muted">{hint ?? 'JPG, PNG or WebP, up to 5 MB.'}</span>
      <input ref={picker} type="file" hidden accept={types.join(',')} aria-label={`Upload ${label}`} onChange={(e) => { const f = e.target.files?.[0]; if (f) void pick(f); }} />
    </div>
    {status && <UploadProgress stage={status.stage} percent={status.percent} />}
    {(problem || errors[prefix]) && <p role="alert" className="text-xs text-danger">{problem || errors[prefix]}</p>}
  </fieldset>;
}
