import Button from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Field';
import { TagInput } from '@/components/ui/Inputs';
import MarkdownEditor from '@/components/ui/MarkdownEditor';
import Repeater from '@/components/ui/Repeater';
import type { DataOf } from './types';

type Data = DataOf<'case-studies'>;
/** Props for a case-study sub-section: the payload, a patch setter and Zod errors keyed by path. */
export interface PartProps { value: Data; set: (patch: Partial<Data>) => void; errors: Record<string, string> }

const engagementSuggestions = ['Web Application Pentesting', 'Android Application Pentesting', 'iOS Application Pentesting', 'API Security Testing', 'Network Pentesting', 'Cloud Configuration Review'];

/** Requirement specification: short bullet points, 4–5 recommended. */
export function CaseStudyRequirements({ value, set, errors }: PartProps) {
  return <Repeater legend="Requirement specification" items={value.requirement_points} onChange={(requirement_points) => set({ requirement_points })} max={10}
    create={() => ''} addLabel="Add point" error={errors.requirement_points} itemLabel={(p, i) => p || `Point ${i + 1}`}
    hint="4–5 short points work best, e.g. “Validating the security posture of their web & Android applications”."
    render={(point, update, i) => <Input label={`Point ${i + 1}`} required maxLength={300} value={point} onChange={(e) => update(e.target.value)} error={errors[`requirement_points.${i}`]} />} />;
}

/** Engagement overview: the services delivered, with quick-add suggestions. */
export function CaseStudyEngagement({ value, set, errors }: PartProps) {
  const items = value.engagement_items;
  const titles = new Set(items.map((item) => item.title.trim().toLowerCase()));
  const suggestions = engagementSuggestions.filter((s) => !titles.has(s.toLowerCase()));
  return <div className="space-y-4">
    <Repeater legend="Engagement items" items={items} onChange={(engagement_items) => set({ engagement_items })} max={10}
      create={() => ({ title: '', description: '' })} addLabel="Add engagement item" error={errors.engagement_items} itemLabel={(item, i) => item.title || `Item ${i + 1}`}
      render={(item, update, i) => <div className="space-y-4">
        <Input label="Service" required maxLength={120} value={item.title} onChange={(e) => update({ ...item, title: e.target.value })} error={errors[`engagement_items.${i}.title`]} />
        <MarkdownEditor label="Short description" rows={4} value={item.description} onChange={(description) => update({ ...item, description })} error={errors[`engagement_items.${i}.description`]} />
      </div>} />
    {suggestions.length > 0 && items.length < 10 && <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs text-muted">Quick add:</span>
      {suggestions.map((title) => <Button key={title} type="button" variant="ghost" size="sm" onClick={() => set({ engagement_items: [...items, { title, description: '' }] })}>+ {title}</Button>)}
    </div>}
  </div>;
}

/** 4. The Solution: Parallel testing tracks/layers. */
export function CaseStudySolutionTracks({ value, set, errors }: PartProps) {
  return <Repeater legend="Parallel assessment tracks" items={value.tracks ?? []} onChange={(tracks) => set({ tracks })} max={10}
    create={() => ({ title: '', description: '', tags: [] })} addLabel="Add track" error={errors.tracks} itemLabel={(t, i) => t.title || `Track ${i + 1}`}
    hint="e.g. AWS IAM & Cloud Architecture, EKS & Container Security"
    render={(t, update, i) => <div className="space-y-3">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Track title" required maxLength={120} value={t.title} onChange={(e) => update({ ...t, title: e.target.value })} error={errors[`tracks.${i}.title`]} />
        <Input label="Description" maxLength={500} value={t.description} onChange={(e) => update({ ...t, description: e.target.value })} error={errors[`tracks.${i}.description`]} />
      </div>
      <TagInput label="Tags" max={10} value={t.tags ?? []} onChange={(tags) => update({ ...t, tags })} hint="Press Enter to add tags" />
    </div>} />;
}

/** 5. Why Automated Scans Came Clean: comparison points. */
export function CaseStudyScanComparisons({ value, set, errors }: PartProps) {
  return <Repeater legend="Scanner comparison items" items={value.scan_comparisons ?? []} onChange={(scan_comparisons) => set({ scan_comparisons })} max={10}
    create={() => ({ control: '', automated_saw: '', cyenetic_exploited: '' })} addLabel="Add comparison item" error={errors.scan_comparisons} itemLabel={(c, i) => c.control || `Control ${i + 1}`}
    hint="Compare what automated scanners saw vs what manual pentesting uncovered."
    render={(c, update, i) => <div className="space-y-3">
      <Input label="Security control / layer" required maxLength={120} value={c.control} onChange={(e) => update({ ...c, control: e.target.value })} error={errors[`scan_comparisons.${i}.control`]}
        placeholder="e.g. Amazon S3 Buckets, AWS IAM Roles" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Textarea label="What automated scanner saw" rows={2} maxLength={500} value={c.automated_saw} onChange={(e) => update({ ...c, automated_saw: e.target.value })} error={errors[`scan_comparisons.${i}.automated_saw`]} />
        <Textarea label="What Cyenetic exploited" rows={2} maxLength={500} value={c.cyenetic_exploited} onChange={(e) => update({ ...c, cyenetic_exploited: e.target.value })} error={errors[`scan_comparisons.${i}.cyenetic_exploited`]} />
      </div>
    </div>} />;
}

/** 6. Key Findings: detailed vulnerabilities with CVSS and exploitation paths. */
export function CaseStudyKeyFindings({ value, set, errors }: PartProps) {
  const severities = ['Critical', 'High', 'Medium', 'Low', 'Informational'];
  return <Repeater legend="Validated vulnerabilities" items={value.key_findings ?? []} onChange={(key_findings) => set({ key_findings })} max={20}
    create={() => ({ title: '', severity: 'High', cvss: '', root_cause: '', exploitation_path: '' })} addLabel="Add vulnerability" error={errors.key_findings} itemLabel={(f, i) => f.title || `Finding ${i + 1}`}
    render={(f, update, i) => <div className="space-y-3">
      <div className="grid gap-4 sm:grid-cols-[1fr_140px_100px]">
        <Input label="Finding title" required maxLength={200} value={f.title} onChange={(e) => update({ ...f, title: e.target.value })} error={errors[`key_findings.${i}.title`]} />
        <Select label="Severity" value={f.severity} onChange={(e) => update({ ...f, severity: e.target.value })} options={severities.map((s) => ({ value: s, label: s }))} />
        <Input label="CVSS" maxLength={20} value={f.cvss} onChange={(e) => update({ ...f, cvss: e.target.value })} error={errors[`key_findings.${i}.cvss`]} placeholder="e.g. 9.6" />
      </div>
      <Textarea label="Technical root cause" rows={2} maxLength={2000} value={f.root_cause} onChange={(e) => update({ ...f, root_cause: e.target.value })} error={errors[`key_findings.${i}.root_cause`]} />
      <Textarea label="Exploitation path" rows={2} maxLength={2000} value={f.exploitation_path} onChange={(e) => update({ ...f, exploitation_path: e.target.value })} error={errors[`key_findings.${i}.exploitation_path`]} />
    </div>} />;
}

/** 7. The Result and Remediation: remediation benefits and actions. */
export function CaseStudyRemediations({ value, set, errors }: PartProps) {
  return <Repeater legend="Remediation actions & benefits" items={value.remediations ?? []} onChange={(remediations) => set({ remediations })} max={10}
    create={() => ({ title: '', description: '' })} addLabel="Add action" error={errors.remediations} itemLabel={(r, i) => r.title || `Item ${i + 1}`}
    render={(r, update, i) => <div className="grid gap-4 sm:grid-cols-2">
      <Input label="Action / benefit title" required maxLength={120} value={r.title} onChange={(e) => update({ ...r, title: e.target.value })} error={errors[`remediations.${i}.title`]} />
      <Input label="Description" maxLength={500} value={r.description} onChange={(e) => update({ ...r, description: e.target.value })} error={errors[`remediations.${i}.description`]} />
    </div>} />;
}
