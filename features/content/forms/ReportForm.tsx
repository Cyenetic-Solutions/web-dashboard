import { Input, Select, Switch, Textarea } from '@/components/ui/Field';
import ImageField from '../ImageField';
import PdfAttachmentField from './PdfAttachmentField';
import type { FormProps } from './types';

const sampleNetPdfs = [
  {
    name: 'OffSec Enterprise Report',
    url: 'https://www.offsec.com/reports/sample-penetration-testing-report.pdf',
    category: 'Red Team Deliverable',
  },
  {
    name: 'DVWA Web Pentest Report',
    url: 'https://raw.githubusercontent.com/karthickkumar3011/DVWA-Penetration-Testing-Report/main/DVWA_Medium-level_pentest_report.pdf',
    category: 'Sample Pentest Report',
  },
  {
    name: 'Infrastructure & Network Audit',
    url: 'https://raw.githubusercontent.com/JoasASantos/information-security-relatory/master/Sample-Penetration-Test-Report.pdf',
    category: 'Cloud Assessment Report',
  },
];

const reportCategories = [
  'Sample Pentest Report',
  'Cloud Assessment Report',
  'Red Team Deliverable',
  'Web Application Assessment',
  'External Attack Surface Report',
  'Code Audit & Architecture Report',
];

/** Sample report deliverable form with dedicated PDF document attachment and preview. */
export default function ReportForm({ value, onChange, errors }: FormProps<'reports'>) {
  return (
    <div className="space-y-6">
      <Input
        label="Report Title"
        required
        value={value.title}
        onChange={(e) => onChange({ ...value, title: e.target.value })}
        error={errors.title}
        className="text-lg"
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <Select
          label="Section"
          value={value.report_type ?? 'sample-audit-report'}
          onChange={(e) => onChange({ ...value, report_type: e.target.value as typeof value.report_type })}
          error={errors.report_type}
          options={[
            { value: 'sample-audit-report', label: 'Sample audit reports' },
            { value: 'company-insight', label: 'Company insights' },
          ]}
          hint="Choose which section on /reports-insights this item appears under."
        />
        <div>
          <Input
            label="Category"
            required
            list="report-categories"
            value={value.category}
            onChange={(e) => onChange({ ...value, category: e.target.value })}
            error={errors.category}
            hint="Choose a report category or type a custom one."
          />
          <datalist id="report-categories">
            {reportCategories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>
      </div>

      <div className="flex items-center border border-line bg-surface-2 px-3 py-2">
        <Switch
          label="Email-gated download"
          hint="Require visitors to submit a work email before downloading."
          checked={value.is_gated}
          onChange={(is_gated) => onChange({ ...value, is_gated })}
        />
      </div>

      <Textarea
        label="Executive Description / Scope Summary"
        required
        rows={4}
        value={value.description}
        onChange={(e) => onChange({ ...value, description: e.target.value })}
        error={errors.description}
        hint="Displayed on the public Sample Reports page under the title."
      />

      <PdfAttachmentField
        emptyHint="Upload a PDF file, enter a public HTTPS PDF URL, or select a verified sample below."
        value={value.file_url ?? ''}
        onChange={(file_url) => onChange({ ...value, file_url })}
        error={errors.file_url}
        quickSamples={sampleNetPdfs}
        onSelectSample={(preset) =>
          onChange({
            ...value,
            file_url: preset.url,
            category: value.category || preset.category,
          })
        }
      />

      <ImageField
        label="Cover Image (Optional card visual)"
        purpose="blog-cover"
        prefix="cover_image"
        errors={errors}
        value={value.cover_image ?? null}
        onChange={(cover_image) => onChange({ ...value, cover_image })}
        hint="Optional banner or graphic thumbnail shown on the report card preview."
      />
    </div>
  );
}
