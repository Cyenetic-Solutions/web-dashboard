import { Input, Textarea } from '@/components/ui/Field';
import type { FormProps } from './types';

/** JSON-based editor for variable-length page sections; schema validation runs locally and again in the API. */
export default function PartnershipPageForm({ value, onChange, errors }: FormProps<'partnership-pages'>) {
  return <div className="space-y-5">
    <Input label="Document title" required value={value.title} onChange={(event) => onChange({ ...value, title: event.target.value })} error={errors.title} />
    <Textarea label="Partnership page content (JSON)" required rows={28} spellCheck={false} className="font-mono text-xs leading-relaxed"
      value={value.content_json} onChange={(event) => onChange({ ...value, content_json: event.target.value })}
      error={errors.content_json ?? errors.form} hint="Edit copy, partner profiles, commercial models, deliverables, safeguards, onboarding steps and FAQs. The API validates this document before saving." />
    <p className="text-xs text-muted">New records start with the current page template. The JSON document also accepts optional `seoTitle` and `seoDescription`. The public page reads the latest published document; drafts and review states remain private.</p>
  </div>;
}
