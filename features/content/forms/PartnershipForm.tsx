import { Input, Textarea } from '@/components/ui/Field';
import type { FormProps } from './types';

/** Partnership profile card editor. */
export default function PartnershipForm({ value, onChange, errors }: FormProps<'partnerships'>) {
  return (
    <div className="space-y-5">
      <Input label="Partner profile title" required value={value.title} onChange={(e) => onChange({ ...value, title: e.target.value })} error={errors.title} />
      <Textarea label="Target partners" required rows={2} maxLength={300} value={value.tag} onChange={(e) => onChange({ ...value, tag: e.target.value })} error={errors.tag} />
      <Textarea label="Partner value" required rows={4} value={value.summary} onChange={(e) => onChange({ ...value, summary: e.target.value })} error={errors.summary} />
      <Input label="Sort order" type="number" min={0} value={String(value.sort_order)} onChange={(e) => onChange({ ...value, sort_order: Math.max(0, Number(e.target.value) || 0) })} />
    </div>
  );
}
