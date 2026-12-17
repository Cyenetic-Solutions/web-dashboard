import { useRef, useState } from 'react';
import Button from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import UploadProgress from '@/components/ui/UploadProgress';
import { usePdfUpload } from '../ImageField';
import type { UploadStage } from '@/services/media';

export interface PdfQuickSample {
  name: string;
  category: string;
  url: string;
}

/** Reusable PDF upload + URL attachment field supporting drag-and-drop, progress, and live preview. */
export default function PdfAttachmentField({
  label = 'PDF File URL',
  legend = 'Attached PDF Deliverable (Upload or URL)',
  emptyHint = 'Upload a PDF file or enter a public HTTPS PDF URL.',
  urlHint = 'Paste a public HTTPS link or upload a .pdf file (up to 50 MB).',
  value,
  onChange,
  error,
  quickSamples,
  onSelectSample,
}: {
  label?: string;
  legend?: string;
  emptyHint?: string;
  urlHint?: string;
  value: string;
  onChange: (url: string) => void;
  error?: string;
  quickSamples?: readonly PdfQuickSample[];
  onSelectSample?: (sample: PdfQuickSample) => void;
}) {
  const hasPdf = Boolean(value && value.trim().length > 0);
  const uploadPdf = usePdfUpload();
  const pdfPicker = useRef<HTMLInputElement>(null);
  const [uploadStatus, setUploadStatus] = useState<{ stage: UploadStage; percent: number } | null>(null);
  const [uploadError, setUploadError] = useState('');

  async function handlePdfPick(file: File) {
    setUploadError('');
    setUploadStatus({ stage: 'uploading', percent: 0 });
    try {
      const url = await uploadPdf(
        file,
        (fraction) => setUploadStatus((prev) => ({ stage: prev?.stage ?? 'uploading', percent: Math.round(fraction * 100) })),
        (stage) => setUploadStatus((prev) => ({ stage, percent: stage === 'validating' ? 100 : (prev?.percent ?? 0) })),
      );
      onChange(url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'PDF upload failed');
    } finally {
      setUploadStatus(null);
      if (pdfPicker.current) pdfPicker.current.value = '';
    }
  }

  return (
    <fieldset className="min-w-0 space-y-4 border border-line bg-surface-2 p-4">
      <legend className="px-1 text-sm font-semibold uppercase tracking-wider text-accent">{legend}</legend>

      <div
        className="flex flex-col gap-3 border border-line bg-surface p-3 sm:flex-row sm:items-center sm:justify-between"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = e.dataTransfer.files[0];
          if (f) void handlePdfPick(f);
        }}
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center border border-accent bg-accent/10 font-mono text-xs font-bold text-accent">
            PDF
          </span>
          <div className="min-w-0">
            <span className="block text-xs font-medium text-foreground">
              {hasPdf ? 'Active PDF Deliverable' : 'No PDF attached'}
            </span>
            <span className="block truncate font-mono text-[11px] text-muted">{value || emptyHint}</span>
          </div>
        </div>
        {hasPdf && (
          <div className="flex shrink-0 items-center gap-2">
            <a
              href={value}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center border border-accent/40 bg-accent/10 px-3 font-mono text-xs text-accent hover:bg-accent/20"
            >
              View / Test PDF ↗
            </a>
            <Button type="button" variant="ghost" size="sm" onClick={() => onChange('')}>
              Clear
            </Button>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
          <Input
            label={label}
            type="url"
            placeholder="https://... or /methodology/..."
            value={value}
            onChange={(e) => onChange(e.target.value)}
            error={error}
            hint={urlHint}
          />
        </div>
        <div className="flex shrink-0 flex-col gap-1.5 sm:pt-[22px]">
          <Button
            type="button"
            variant="secondary"
            loading={uploadStatus !== null}
            onClick={() => pdfPicker.current?.click()}
          >
            {uploadStatus
              ? uploadStatus.stage === 'validating'
                ? 'Validating...'
                : `Uploading ${uploadStatus.percent}%`
              : 'Upload PDF'}
          </Button>
          <input
            ref={pdfPicker}
            type="file"
            hidden
            accept="application/pdf,.pdf"
            aria-label="Upload PDF file"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handlePdfPick(f);
            }}
          />
        </div>
      </div>

      {uploadStatus && <UploadProgress stage={uploadStatus.stage} percent={uploadStatus.percent} />}
      {uploadError && (
        <p role="alert" className="text-xs text-danger">
          {uploadError}
        </p>
      )}

      {quickSamples && quickSamples.length > 0 && (
        <div className="space-y-2 border-t border-line pt-2">
          <span className="block font-mono text-[11px] uppercase tracking-wider text-muted">
            Quick-Attach Verified Sample PDFs From Net:
          </span>
          <div className="flex flex-wrap gap-2">
            {quickSamples.map((preset) => (
              <button
                key={preset.name}
                type="button"
                className="border border-line bg-surface px-2.5 py-1 text-left font-mono text-xs transition-colors hover:border-accent hover:text-accent"
                onClick={() => (onSelectSample ? onSelectSample(preset) : onChange(preset.url))}
              >
                + {preset.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </fieldset>
  );
}
