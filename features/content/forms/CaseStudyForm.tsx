import { Input } from '@/components/ui/Field';
import MarkdownEditor from '@/components/ui/MarkdownEditor';
import ImageField from '../ImageField';
import Section from './Section';
import CaseStudyGraphsEditor from './CaseStudyGraphsEditor';
import type { FormProps } from './types';

/** Case study editor structured to match the frontend editorial report sequence. */
export default function CaseStudyForm({ value, onChange, errors }: FormProps<'case-studies'>) {
  const set = (patch: Partial<typeof value>) => onChange({ ...value, ...patch });
  return <div className="space-y-8">
    {/* Header fields */}
    <div className="space-y-5">
      <Input label="Title" required maxLength={160} value={value.title} onChange={(e) => set({ title: e.target.value })} error={errors.title} className="text-lg" />
      <Input label="Subtitle" required maxLength={200} value={value.tagline} onChange={(e) => set({ tagline: e.target.value })} error={errors.tagline}
        hint="One line under the title, e.g. “Securing a fintech's web and Android apps before launch”." />
      <ImageField label="Cover image" purpose="case-cover" prefix="cover_image" errors={errors} value={value.cover_image} onChange={(cover_image) => set({ cover_image })} />
    </div>

    {/* 01 The Client */}
    <Section id="cs-client" n={1} title="The Client">
      <MarkdownEditor label="Company Overview" required rows={6} value={value.company_overview} onChange={(company_overview) => set({ company_overview })} error={errors.company_overview} />
    </Section>

    {/* 02 The Challenge */}
    <Section id="cs-challenge" n={2} title="The Challenge">
      <MarkdownEditor label="Company requirement" required rows={8} value={value.requirement_markdown} onChange={(requirement_markdown) => set({ requirement_markdown })}
        error={errors.requirement_markdown} hint="The challenge context and compliance requirements." />
    </Section>

    {/* 03 Scope of the Engagement */}
    <Section id="cs-scope" n={3} title="Scope of the Engagement">
      <MarkdownEditor label="Scope description" rows={6} value={value.scope_markdown || value.test_types.join(', ')} onChange={(scope_markdown) => set({ scope_markdown, test_types: [] })}
        error={errors.scope_markdown} hint="e.g. Web App Pentest, Android Security Assessment, API Penetration Testing — describe the attack surface, environments, and testing boundaries." />
    </Section>

    {/* 04 The Solution */}
    <Section
      id="cs-solution"
      n={4}
      title={
        <span className="flex flex-wrap items-center gap-2">
          <span>The Solution:</span>
          <select
            aria-label="Pentest type"
            value={value.solution_type ?? 'Grey-Box Pentest'}
            onChange={(e) => set({ solution_type: e.target.value as typeof value.solution_type })}
            className="border border-line bg-surface-2 px-2.5 py-1 font-sans text-sm font-semibold text-ink focus:border-accent focus:outline-none"
          >
            <option value="Black-Box Pentest">Black-Box Pentest</option>
            <option value="White-Box Pentest">White-Box Pentest</option>
            <option value="Grey-Box Pentest">Grey-Box Pentest</option>
          </select>
          <span>via Tri Team Pentesting</span>
        </span>
      }
    >
      <MarkdownEditor label="Solution & methodology overview" rows={6} value={value.solution_markdown ?? ''} onChange={(solution_markdown) => set({ solution_markdown })}
        error={errors.solution_markdown} hint="Describe grey-box access, credentials, IaC inputs, and multi-team testing." />
    </Section>

    {/* 05 Why the Automated Scans Came Back Clean */}
    <Section id="cs-clean-scans" n={5} title="Why the Automated Scans Came Back Clean">
      <MarkdownEditor label="Scanner limitations overview" rows={6} value={value.clean_scans_markdown ?? ''} onChange={(clean_scans_markdown) => set({ clean_scans_markdown })}
        error={errors.clean_scans_markdown} hint="Explain why CSPM/DAST scanners reported zero findings." />
    </Section>

    {/* 06 Findings by Severity & Category */}
    <Section id="cs-graphs" n={6} title="Findings by Severity & Category">
      <CaseStudyGraphsEditor value={value} set={set} errors={errors} />
    </Section>

    {/* 07 Key Findings */}
    <Section id="cs-findings" n={7} title="Key Findings">
      <MarkdownEditor label="Findings summary" rows={6} value={value.findings_summary ?? ''} onChange={(findings_summary) => set({ findings_summary })}
        error={errors.findings_summary} hint="Summary of total vulnerabilities discovered, triage, and key findings." />
    </Section>

    {/* 08 Impact of the Tri Team Pentesting */}
    <Section id="cs-impact" n={8} title="Impact of the Tri Team Pentesting">
      <MarkdownEditor label="Business & compliance outcome" rows={6} value={value.business_outcomes ?? ''} onChange={(business_outcomes) => set({ business_outcomes })}
        error={errors.business_outcomes} hint="e.g. SOC 2 / ISO 27001 zero non-conformities, enterprise banking deals closed." />
    </Section>

    {/* 09 The Result & Remediation */}
    <Section id="cs-result" n={9} title="The Result & Remediation">
      <MarkdownEditor label="Remediation summary & patch details" rows={6} value={value.result_markdown ?? ''} onChange={(result_markdown) => set({ result_markdown })}
        error={errors.result_markdown} hint="Describe the 14-day remediation turnaround, Terraform diffs, and verification retest." />
    </Section>
  </div>;
}
