import { Input, Textarea } from '@/components/ui/Field';
import ImageField from '../ImageField';
import type { FormProps } from './types';

/** Client testimonial editor for the public /testimonials page. */
export default function TestimonialForm({ value, onChange, errors }: FormProps<'testimonials'>) {
  return (
    <div className="space-y-5">
      <Input label="Author / Title" required value={value.title} onChange={(e) => onChange({ ...value, title: e.target.value })} error={errors.title} hint="e.g. VP of Information Security" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Role / Organization" required value={value.role} onChange={(e) => onChange({ ...value, role: e.target.value })} error={errors.role} hint="e.g. Global Fintech Infrastructure" />
        <Input label="Company / Sector" value={value.company} onChange={(e) => onChange({ ...value, company: e.target.value })} error={errors.company} />
      </div>
      <Textarea label="Quote" required rows={4} value={value.quote} onChange={(e) => onChange({ ...value, quote: e.target.value })} error={errors.quote} />
      <ImageField
        label="Photo (optional)"
        purpose="avatar"
        prefix="photo"
        errors={errors}
        value={value.photo}
        onChange={(photo) => onChange({ ...value, photo })}
        hint="Square JPG, PNG or WebP, up to 2 MB."
        maxBytes={2 * 1024 * 1024}
      />
      <Input label="Sort order" type="number" min={0} value={String(value.sort_order)} onChange={(e) => onChange({ ...value, sort_order: Math.max(0, Number(e.target.value) || 0) })} />
    </div>
  );
}
