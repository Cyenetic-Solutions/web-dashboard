import { Input, Select, Textarea } from '@/components/ui/Field';
import { Segmented, TagInput } from '@/components/ui/Inputs';
import MarkdownEditor from '@/components/ui/MarkdownEditor';
import { companySizes } from '@/services/content.schema';
import ImageField from '../ImageField';
import CaseStudyPeople from './CaseStudyPeople';
import Section from './Section';
import CaseStudyGraphsEditor from './CaseStudyGraphsEditor';
import {
  CaseStudyEngagement,
  CaseStudyRequirements,
  CaseStudySolutionTracks,
  CaseStudyScanComparisons,
  CaseStudyKeyFindings,
  CaseStudyRemediations,
} from './CaseStudyLists';
import type { FormProps } from './types';

const sections = [
  ['cs-client', 'The Client'],
  ['cs-challenge', 'The Challenge'],
  ['cs-scope', 'Scope of Engagement'],
  ['cs-solution', 'The Solution'],
  ['cs-clean-scans', 'Automated Scans'],
  ['cs-findings', 'Key Findings'],
  ['cs-graphs', 'Metrics & Graphs'],
  ['cs-result', 'Result & Remediation'],
] as const;

/** Case study editor structured around the 7 core executive report headings. */
export default function CaseStudyForm({ value, onChange, errors }: FormProps<'case-studies'>) {
  const set = (patch: Partial<typeof value>) => onChange({ ...value, ...patch });
  return <div className="space-y-8">
    <nav aria-label="Case study sections" className="-mx-1 flex gap-1 overflow-x-auto border-b border-line px-1 pb-2">
      {sections.map(([id, label], i) => <a key={id} href={`#${id}`} className="shrink-0 px-2 py-1 font-mono text-[11px] uppercase tracking-wider text-muted hover:text-accent-strong">{i + 1}. {label}</a>)}
    </nav>

    {/* 1. The Client */}
    <Section id="cs-client" n={1} title="1. The Client">
      <Input label="Title" required maxLength={160} value={value.title} onChange={(e) => set({ title: e.target.value })} error={errors.title} className="text-lg" />
      <Input label="Tagline" required maxLength={200} value={value.tagline} onChange={(e) => set({ tagline: e.target.value })} error={errors.tagline}
        hint="One line under the title, e.g. “Securing a fintech's web and Android apps before launch”." />
      <div className="grid gap-5 sm:grid-cols-2">
        <Segmented label="Client display" value={value.is_anonymized ? 'moniker' : 'brand'} onChange={(mode) => set({ is_anonymized: mode === 'moniker' })}
          options={[{ value: 'moniker', label: 'Moniker' }, { value: 'brand', label: 'Public brand' }]} />
        <Input label={value.is_anonymized ? 'Client moniker' : 'Company name'} required maxLength={120} value={value.client_display_name} onChange={(e) => set({ client_display_name: e.target.value })}
          error={errors.client_display_name} hint={value.is_anonymized ? 'Published publicly. Remove the real name from every text field yourself; nothing is auto-redacted.' : 'Only use with written client approval.'} />
      </div>
      <Textarea label="Company quote" rows={2} maxLength={500} value={value.company_quote} onChange={(e) => set({ company_quote: e.target.value })} error={errors.company_quote}
        hint="Shown as a pull quote." />
      <Textarea label="Company overview" required rows={4} maxLength={2000} value={value.company_overview} onChange={(e) => set({ company_overview: e.target.value })} error={errors.company_overview} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Input label="Address" maxLength={200} value={value.company_address} onChange={(e) => set({ company_address: e.target.value })} error={errors.company_address}
          hint="City and country is usually enough." />
        <Select label="Company size" value={value.company_size ?? ''} onChange={(e) => set({ company_size: companySizes.find((s) => s === e.target.value) ?? null })}
          options={[{ value: '', label: 'Not specified' }, ...companySizes.map((s) => ({ value: s, label: `${s} employees` }))]} />
      </div>
      <ImageField label="Cover image" purpose="case-cover" prefix="cover_image" errors={errors} value={value.cover_image} onChange={(cover_image) => set({ cover_image })} />
    </Section>

    {/* 2. The Challenge */}
    <Section id="cs-challenge" n={2} title="2. The Challenge">
      <MarkdownEditor label="Company requirement" required rows={8} value={value.requirement_markdown} onChange={(requirement_markdown) => set({ requirement_markdown })}
        error={errors.requirement_markdown} hint="The challenge context and compliance requirements." />
      <CaseStudyRequirements value={value} set={set} errors={errors} />
    </Section>

    {/* 3. Scope of the Engagement */}
    <Section id="cs-scope" n={3} title="3. Scope of the Engagement">
      <div>
        <TagInput label="Test type" max={12} value={value.test_types} onChange={(test_types) => set({ test_types })}
          hint="e.g. AWS Organizations, Amazon EKS, Lambda, S3 Vaults, API Gateway. Press Enter to add." />
        {errors.test_types && <p className="mt-1 text-xs text-danger">{errors.test_types}</p>}
      </div>
      <CaseStudyEngagement value={value} set={set} errors={errors} />
    </Section>

    {/* 4. The Solution */}
    <Section id="cs-solution" n={4} title="4. The Solution: Grey-Box Pentest via 3-Layer Parallel Architecture">
      <MarkdownEditor label="Solution & methodology overview" rows={6} value={value.solution_markdown ?? ''} onChange={(solution_markdown) => set({ solution_markdown })}
        error={errors.solution_markdown} hint="Describe grey-box access, credentials, IaC inputs, and multi-team testing." />
      <CaseStudySolutionTracks value={value} set={set} errors={errors} />
    </Section>

    {/* 5. Why the Automated Scans Came Back Clean */}
    <Section id="cs-clean-scans" n={5} title="5. Why the Automated Scans Came Back Clean">
      <Textarea label="Scanner limitations overview" rows={3} maxLength={2000} value={value.clean_scans_markdown ?? ''} onChange={(e) => set({ clean_scans_markdown: e.target.value })}
        error={errors.clean_scans_markdown} hint="Explain why CSPM/DAST scanners reported zero findings." />
      <CaseStudyScanComparisons value={value} set={set} errors={errors} />
    </Section>

    {/* 6. Key Findings */}
    <Section id="cs-findings" n={6} title="6. Key Findings">
      <Textarea label="Findings summary" rows={3} maxLength={2000} value={value.findings_summary ?? ''} onChange={(e) => set({ findings_summary: e.target.value })}
        error={errors.findings_summary} hint="Summary of total vulnerabilities discovered and triage." />
      <CaseStudyKeyFindings value={value} set={set} errors={errors} />
    </Section>

    {/* 7. Vulnerability Metrics & Graphs */}
    <Section id="cs-graphs" n={7} title="7. Vulnerability Metrics & Graphs">
      <CaseStudyGraphsEditor value={value} set={set} errors={errors} />
    </Section>

    {/* 8. The Result and Remediation */}
    <Section id="cs-result" n={8} title="8. The Result and Remediation">
      <MarkdownEditor label="Remediation summary & patch details" rows={6} value={value.result_markdown ?? ''} onChange={(result_markdown) => set({ result_markdown })}
        error={errors.result_markdown} hint="Describe the 14-day remediation turnaround, Terraform diffs, and verification retest." />
      <CaseStudyRemediations value={value} set={set} errors={errors} />
      <Textarea label="Business & compliance outcome" rows={3} maxLength={2000} value={value.business_outcomes ?? ''} onChange={(e) => set({ business_outcomes: e.target.value })}
        error={errors.business_outcomes} hint="e.g. SOC 2 / ISO 27001 zero non-conformities, enterprise banking deals closed." />
      <CaseStudyPeople value={value} set={set} errors={errors} />
    </Section>
  </div>;
}
