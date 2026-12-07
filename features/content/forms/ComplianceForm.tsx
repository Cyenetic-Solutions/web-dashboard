import Button from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Field';
import { TagInput } from '@/components/ui/Inputs';
import type { FormProps } from './types';

/** Compliance framework page editor for /compliance/[slug]. */
export default function ComplianceForm({ value, onChange, errors }: FormProps<'compliance'>) {
  const set = (patch: Partial<typeof value>) => onChange({ ...value, ...patch });
  const setMap = (i: number, patch: Partial<(typeof value.mapping_rows)[number]>) =>
    set({ mapping_rows: value.mapping_rows.map((r, j) => (j === i ? { ...r, ...patch } : r)) });
  const setFaq = (i: number, patch: Partial<(typeof value.faqs)[number]>) =>
    set({ faqs: value.faqs.map((f, j) => (j === i ? { ...f, ...patch } : f)) });

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Input label="Nav / page name" required maxLength={160} value={value.title} onChange={(e) => set({ title: e.target.value })} error={errors.title} />
        <Input label="Framework label" required maxLength={120} value={value.framework_label} onChange={(e) => set({ framework_label: e.target.value })} error={errors.framework_label} />
        <Input label="Sort order" type="number" min={0} value={String(value.sort_order)} onChange={(e) => set({ sort_order: Math.max(0, Number(e.target.value) || 0) })} />
      </div>
      <Input label="Hero title" required maxLength={240} value={value.hero_title} onChange={(e) => set({ hero_title: e.target.value })} error={errors.hero_title} />
      <Textarea label="Hero subtitle" required rows={3} maxLength={1000} value={value.hero_subtitle} onChange={(e) => set({ hero_subtitle: e.target.value })} error={errors.hero_subtitle} />

      <TagInput label="Why it matters (paragraphs)" max={10} value={value.why_paragraphs} onChange={(why_paragraphs) => set({ why_paragraphs })} hint="Press Enter after each paragraph." />
      <Textarea label="Who needs it" required rows={3} value={value.who_needs_paragraph} onChange={(e) => set({ who_needs_paragraph: e.target.value })} error={errors.who_needs_paragraph} />
      <Textarea label="Scope overview" required rows={3} value={value.scope_paragraph} onChange={(e) => set({ scope_paragraph: e.target.value })} error={errors.scope_paragraph} />

      <TagInput label="What we test" max={20} value={value.what_we_test} onChange={(what_we_test) => set({ what_we_test })} hint="Press Enter after each bullet." />
      <TagInput label="What we don't do" max={20} value={value.what_we_dont} onChange={(what_we_dont) => set({ what_we_dont })} hint="Press Enter after each bullet." />

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">Framework mapping rows ({value.mapping_rows.length})</legend>
        {value.mapping_rows.map((row, i) => (
          <div key={i} className="grid gap-3 border border-line bg-surface-2 p-4">
            <Input label="Requirement / Control" required value={row.requirement} onChange={(e) => setMap(i, { requirement: e.target.value })} />
            <Textarea label="What we test" required rows={2} value={row.whatWeTest} onChange={(e) => setMap(i, { whatWeTest: e.target.value })} />
            <Textarea label="Evidence produced" required rows={2} value={row.evidence} onChange={(e) => setMap(i, { evidence: e.target.value })} />
            <Button type="button" variant="ghost" onClick={() => set({ mapping_rows: value.mapping_rows.filter((_, j) => j !== i) })}>Remove row</Button>
          </div>
        ))}
        <Button type="button" variant="secondary" onClick={() => set({ mapping_rows: [...value.mapping_rows, { requirement: '', whatWeTest: '', evidence: '' }] })}>Add mapping row</Button>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">FAQs ({value.faqs.length})</legend>
        {value.faqs.map((faq, i) => (
          <div key={i} className="grid gap-3 border border-line bg-surface-2 p-4">
            <Input label="Question" required value={faq.question} onChange={(e) => setFaq(i, { question: e.target.value })} />
            <Textarea label="Answer" required rows={2} value={faq.answer} onChange={(e) => setFaq(i, { answer: e.target.value })} />
            <Button type="button" variant="ghost" onClick={() => set({ faqs: value.faqs.filter((_, j) => j !== i) })}>Remove FAQ</Button>
          </div>
        ))}
        <Button type="button" variant="secondary" onClick={() => set({ faqs: [...value.faqs, { question: '', answer: '' }] })}>Add FAQ</Button>
      </fieldset>
    </div>
  );
}
