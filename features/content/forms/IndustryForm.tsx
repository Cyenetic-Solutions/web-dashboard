import { Input, Textarea } from '@/components/ui/Field';
import { TagInput } from '@/components/ui/Inputs';
import type { FormProps } from './types';

/** Industry / Sector vertical editor for Industries We Serve and case study sectors. */
export default function IndustryForm({ value, onChange, errors }: FormProps<'industries'>) {
  const set = (patch: Partial<typeof value>) => onChange({ ...value, ...patch });
  return (
    <div className="space-y-5">
      <Input
        label="Industry / Sector name"
        required
        maxLength={120}
        value={value.title}
        onChange={(e) => set({ title: e.target.value })}
        error={errors.title}
        hint="Shown in the Solutions → Industries We Serve dropdown and Case Study sector list."
      />
      <Input
        label="Headline"
        required
        maxLength={300}
        value={value.headline}
        onChange={(e) => set({ headline: e.target.value })}
        error={errors.headline}
      />
      <Textarea
        label="Summary"
        required
        rows={4}
        maxLength={1000}
        value={value.summary}
        onChange={(e) => set({ summary: e.target.value })}
        error={errors.summary}
      />
      <TagInput
        label="Primary attack surfaces"
        max={15}
        value={value.focus_areas}
        onChange={(focus_areas) => set({ focus_areas })}
        hint="Press Enter to add each focus area."
      />
      <TagInput
        label="Compliance & audit frameworks"
        max={15}
        value={value.compliance}
        onChange={(compliance) => set({ compliance })}
        hint="e.g. SOC 2, ISO 27001, PCI-DSS, HIPAA, GDPR."
      />
      <Input
        label="Sort order"
        type="number"
        min={0}
        value={String(value.sort_order)}
        onChange={(e) => set({ sort_order: Math.max(0, Number(e.target.value) || 0) })}
      />
    </div>
  );
}
