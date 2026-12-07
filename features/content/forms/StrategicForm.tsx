import Button from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Field';
import { TagInput } from '@/components/ui/Inputs';
import type { FormProps } from './types';

/** Strategic & Release Readiness page editor for /strategic-release-readiness/[slug]. */
export default function StrategicForm({ value, onChange, errors }: FormProps<'strategic-readiness'>) {
  const set = (patch: Partial<typeof value>) => onChange({ ...value, ...patch });
  const setCost = (i: number, patch: Partial<(typeof value.skipping_costs)[number]>) =>
    set({ skipping_costs: value.skipping_costs.map((c, j) => (j === i ? { ...c, ...patch } : c)) });
  const setQ = (i: number, patch: Partial<(typeof value.other_side_questions)[number]>) =>
    set({ other_side_questions: value.other_side_questions.map((q, j) => (j === i ? { ...q, ...patch } : q)) });
  const setWhen = (i: number, patch: Partial<(typeof value.when_items)[number]>) =>
    set({ when_items: value.when_items.map((w, j) => (j === i ? { ...w, ...patch } : w)) });
  const setFaq = (i: number, patch: Partial<(typeof value.faqs)[number]>) =>
    set({ faqs: value.faqs.map((f, j) => (j === i ? { ...f, ...patch } : f)) });

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Nav / milestone name" required maxLength={160} value={value.title} onChange={(e) => set({ title: e.target.value })} error={errors.title} />
        <Input label="Sort order" type="number" min={0} value={String(value.sort_order)} onChange={(e) => set({ sort_order: Math.max(0, Number(e.target.value) || 0) })} />
      </div>
      <Input label="Hero title" required maxLength={240} value={value.hero_title} onChange={(e) => set({ hero_title: e.target.value })} error={errors.hero_title} />
      <Textarea label="Hero subtitle" required rows={3} maxLength={1000} value={value.hero_subtitle} onChange={(e) => set({ hero_subtitle: e.target.value })} error={errors.hero_subtitle} />

      <Input label="Cost of skipping title" required maxLength={240} value={value.cost_title} onChange={(e) => set({ cost_title: e.target.value })} error={errors.cost_title} />
      <Textarea label="Cost of skipping intro" required rows={2} value={value.cost_intro} onChange={(e) => set({ cost_intro: e.target.value })} error={errors.cost_intro} />
      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">Cost cards ({value.skipping_costs.length})</legend>
        {value.skipping_costs.map((item, i) => (
          <div key={i} className="grid gap-3 border border-line bg-surface-2 p-4">
            <Input label="Title" required value={item.title} onChange={(e) => setCost(i, { title: e.target.value })} />
            <Textarea label="Description" required rows={2} value={item.description} onChange={(e) => setCost(i, { description: e.target.value })} />
            <Button type="button" variant="ghost" onClick={() => set({ skipping_costs: value.skipping_costs.filter((_, j) => j !== i) })}>Remove card</Button>
          </div>
        ))}
        <Button type="button" variant="secondary" onClick={() => set({ skipping_costs: [...value.skipping_costs, { title: '', description: '' }] })}>Add cost card</Button>
      </fieldset>

      <Textarea label="Stakeholder diligence intro" required rows={2} value={value.other_side_intro} onChange={(e) => set({ other_side_intro: e.target.value })} error={errors.other_side_intro} />
      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">Stakeholder questions ({value.other_side_questions.length})</legend>
        {value.other_side_questions.map((item, i) => (
          <div key={i} className="grid gap-3 border border-line bg-surface-2 p-4">
            <Input label="Stakeholder" required value={item.stakeholder} onChange={(e) => setQ(i, { stakeholder: e.target.value })} />
            <Textarea label="Question" required rows={2} value={item.question} onChange={(e) => setQ(i, { question: e.target.value })} />
            <Button type="button" variant="ghost" onClick={() => set({ other_side_questions: value.other_side_questions.filter((_, j) => j !== i) })}>Remove question</Button>
          </div>
        ))}
        <Button type="button" variant="secondary" onClick={() => set({ other_side_questions: [...value.other_side_questions, { stakeholder: '', question: '' }] })}>Add question</Button>
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">When to test milestones ({value.when_items.length})</legend>
        {value.when_items.map((item, i) => (
          <div key={i} className="grid gap-3 border border-line bg-surface-2 p-4 sm:grid-cols-2">
            <Input label="Title" required value={item.title} onChange={(e) => setWhen(i, { title: e.target.value })} />
            <Input label="Timing" required value={item.timing} onChange={(e) => setWhen(i, { timing: e.target.value })} />
            <Textarea label="Description" required rows={2} value={item.description} onChange={(e) => setWhen(i, { description: e.target.value })} wrapperClass="sm:col-span-2" />
            <Button type="button" variant="ghost" onClick={() => set({ when_items: value.when_items.filter((_, j) => j !== i) })}>Remove milestone</Button>
          </div>
        ))}
        <Button type="button" variant="secondary" onClick={() => set({ when_items: [...value.when_items, { title: '', timing: '', description: '' }] })}>Add milestone</Button>
      </fieldset>

      <TagInput label="What we test" max={20} value={value.what_we_test} onChange={(what_we_test) => set({ what_we_test })} hint="Press Enter after each item." />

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
