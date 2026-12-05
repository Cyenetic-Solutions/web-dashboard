import { Input, Textarea } from '@/components/ui/Field';
import type { FormProps } from './types';

/** Career / open position editor. */
export default function CareerForm({ value, onChange, errors }: FormProps<'careers'>) {
  return (
    <div className="space-y-5">
      <Input label="Role title" required value={value.title} onChange={(e) => onChange({ ...value, title: e.target.value })} error={errors.title} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Employment type" required value={value.employment_type} onChange={(e) => onChange({ ...value, employment_type: e.target.value })} error={errors.employment_type} hint="e.g. Full-Time" />
        <Input label="Location" value={value.location} onChange={(e) => onChange({ ...value, location: e.target.value })} error={errors.location} hint="e.g. Remote or Remote / Hybrid" />
      </div>
      <Textarea label="Role description" required rows={4} value={value.summary} onChange={(e) => onChange({ ...value, summary: e.target.value })} error={errors.summary} />
      <Textarea label="Requirements" required rows={3} value={value.requirements} onChange={(e) => onChange({ ...value, requirements: e.target.value })} error={errors.requirements} />
      <Input label="Sort order" type="number" min={0} value={String(value.sort_order)} onChange={(e) => onChange({ ...value, sort_order: Math.max(0, Number(e.target.value) || 0) })} />
    </div>
  );
}
