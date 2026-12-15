import type { Tone } from '@/components/ui/Badge';
import type { InquiryStatus } from '@/services/crm';

/** Column labels and tones for the five-stage inquiries pipeline. */
export const stageMeta: Record<InquiryStatus, { label: string; tone: Tone }> = {
  NEW: { label: 'New', tone: 'accent' },
  ON_REVIEW: { label: 'On Review', tone: 'info' },
  SCOPING: { label: 'Scoping', tone: 'warning' },
  WIN: { label: 'Win', tone: 'success' },
  LOST: { label: 'Lost', tone: 'danger' },
};
export const sourceIcon = { CONTACT_FORM: '✉', ESTIMATOR: '∑', MANUAL: '✎' } as const;
