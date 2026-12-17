import type { UploadStage } from '@/services/media';

interface UploadProgressProps {
  readonly stage: UploadStage;
  readonly percent: number;
  readonly className?: string;
}

/** Displays real-time upload percentage followed by a server-side file validation indicator. */
export default function UploadProgress({ stage, percent, className = '' }: UploadProgressProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const isValidating = stage === 'validating';
  const label = isValidating ? 'Validating file...' : `Uploading ${clamped}%`;

  return (
    <div className={`space-y-1.5 ${className}`.trim()}>
      <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider">
        <span className={isValidating ? 'text-accent' : 'text-muted'}>{label}</span>
        <span className="text-muted">{isValidating ? 'VERIFY' : `${clamped}%`}</span>
      </div>
      <div
        className="h-1.5 w-full overflow-hidden bg-surface-3"
        role="progressbar"
        aria-label={label}
        aria-valuenow={isValidating ? 100 : clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full bg-accent transition-all duration-150 ${isValidating ? 'animate-pulse' : ''}`}
          style={{ width: `${isValidating ? 100 : clamped}%` }}
        />
      </div>
    </div>
  );
}
