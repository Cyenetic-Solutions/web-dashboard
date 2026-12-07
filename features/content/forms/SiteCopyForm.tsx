import { Input, Textarea } from '@/components/ui/Field';
import type { FormProps } from './types';

/** Site-wide strings editor; content remains separate from presentation components. */
export default function SiteCopyForm({ value, onChange, errors }: FormProps<'site-copy'>) {
  return <div className="space-y-5">
    <Input label="Bundle title" required value={value.title} onChange={(event) => onChange({ ...value, title: event.target.value })} error={errors.title} />
    <Textarea label="Grouped page/component copy (JSON)" required rows={32} spellCheck={false} className="font-mono text-xs leading-relaxed"
      value={value.content_json} onChange={(event) => onChange({ ...value, content_json: event.target.value })}
      error={errors.content_json ?? errors.form} hint="Object keys match the existing copy groups and field names. Only supplied strings change; omitted fields keep their template defaults." />
    <p className="text-xs text-muted">New records start with the current template copy. The published bundle applies across public pages and shared components without a frontend deployment.</p>
  </div>;
}
