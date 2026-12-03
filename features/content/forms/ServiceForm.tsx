import Button from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Field';
import { TagInput } from '@/components/ui/Inputs';
import type { FormProps } from './types';

/** Service domain with any number of sub-domains; no fixed catalog count. */
export default function ServiceForm({ value, onChange, errors }: FormProps<'services'>) {
  const subs = value.subDomains;
  const setSub = (i: number, patch: Partial<(typeof subs)[number]>) =>
    onChange({ ...value, subDomains: subs.map((s, j) => (j === i ? { ...s, ...patch } : s)) });

  return (
    <div className="space-y-5">
      <Input label="Domain title" required value={value.title} onChange={(e) => onChange({ ...value, title: e.target.value })} error={errors.title} />
      <Textarea label="Description" required rows={4} value={value.description} onChange={(e) => onChange({ ...value, description: e.target.value })} error={errors.description} />
      <TagInput label="Standards" value={value.standards} onChange={(standards) => onChange({ ...value, standards })} hint="e.g. OWASP ASVS, PTES, NIST 800-115. Press Enter to add." />
      <fieldset className="space-y-3">
        <legend className="mb-1 flex w-full items-center justify-between text-sm font-medium">
          Sub-domains <span className="font-mono text-xs text-muted">{subs.length}</span>
        </legend>
        {errors.subDomains && <p className="text-xs text-danger">{errors.subDomains}</p>}
        {subs.map((sub, i) => {
          const faqs = sub.faqs ?? [];
          const setFaq = (fi: number, patch: Partial<{ question: string; answer: string }>) =>
            setSub(i, { faqs: faqs.map((f, fj) => (fj === fi ? { ...f, ...patch } : f)) });
          return (
            <div key={i} className="grid gap-3 border border-line bg-surface-2 p-4 sm:grid-cols-2">
              <Input label="Title" required value={sub.title} onChange={(e) => setSub(i, { title: e.target.value })} error={errors[`subDomains.${i}.title`]} />
              <Input label="Slug" required className="font-mono" value={sub.slug} onChange={(e) => setSub(i, { slug: e.target.value })} error={errors[`subDomains.${i}.slug`]} />
              <Textarea label="Description" required rows={2} value={sub.description} onChange={(e) => setSub(i, { description: e.target.value })} error={errors[`subDomains.${i}.description`]} wrapperClass="sm:col-span-2" />
              <Input label="Duration" value={sub.duration ?? ''} onChange={(e) => setSub(i, { duration: e.target.value || undefined })} hint="e.g. 5–10 days by scope" />
              <TagInput label="Report slugs (Audits & evidence)" value={sub.reportSlugs ?? []} onChange={(reportSlugs) => setSub(i, { reportSlugs: reportSlugs.length ? reportSlugs : undefined })} hint="Optional sample report slugs. Press Enter to add." />
              <Textarea label="Definition (What is this service?)" rows={3} value={sub.definition ?? ''} onChange={(e) => setSub(i, { definition: e.target.value || undefined })} wrapperClass="sm:col-span-2" />
              <div className="sm:col-span-2">
                <TagInput label="What we test (Coverage areas)" value={sub.coverage ?? []} onChange={(coverage) => setSub(i, { coverage: coverage.length ? coverage : undefined })} hint="Press Enter after each testing area." />
              </div>
              <div className="sm:col-span-2">
                <TagInput label="When you need it (Common reasons)" value={sub.reasons ?? []} onChange={(reasons) => setSub(i, { reasons: reasons.length ? reasons : undefined })} hint="Press Enter after each reason." />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <span className="block text-xs font-medium text-muted">Sub-service FAQs ({faqs.length})</span>
                {faqs.map((faqItem, fi) => (
                  <div key={fi} className="grid gap-2 border border-line bg-surface p-3">
                    <Input label="Question" value={faqItem.question} onChange={(e) => setFaq(fi, { question: e.target.value })} />
                    <Textarea label="Answer" rows={2} value={faqItem.answer} onChange={(e) => setFaq(fi, { answer: e.target.value })} />
                    <div>
                      <Button type="button" variant="danger" size="sm" onClick={() => setSub(i, { faqs: faqs.filter((_, fj) => fj !== fi) })}>
                        Remove FAQ
                      </Button>
                    </div>
                  </div>
                ))}
                <Button type="button" variant="secondary" size="sm" onClick={() => setSub(i, { faqs: [...faqs, { question: '', answer: '' }] })}>
                  + Add FAQ
                </Button>
              </div>
              <div className="sm:col-span-2">
                <Button type="button" variant="danger" size="sm" onClick={() => onChange({ ...value, subDomains: subs.filter((_, j) => j !== i) })}>
                  Remove sub-domain
                </Button>
              </div>
            </div>
          );
        })}
        <Button type="button" variant="secondary" onClick={() => onChange({ ...value, subDomains: [...subs, { slug: '', title: '', description: '' }] })}>
          + Add sub-domain
        </Button>
      </fieldset>
    </div>
  );
}
