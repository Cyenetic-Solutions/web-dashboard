import Button from '@/components/ui/Button';
import { Input, Switch, Textarea } from '@/components/ui/Field';
import ImageField from '../ImageField';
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
  const hasPdf = Boolean(value.file_url && value.file_url.trim().length > 0);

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
        <div className="flex items-center border border-line bg-surface-2 px-3 py-2">
          <Switch
            label="Email-gated download"
            hint="Require visitors to submit a work email before downloading."
            checked={value.is_gated}
            onChange={(is_gated) => onChange({ ...value, is_gated })}
          />
        </div>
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

      <fieldset className="min-w-0 space-y-4 border border-line bg-surface-2 p-4">
        <legend className="px-1 text-sm font-semibold uppercase tracking-wider text-accent">
          Attached PDF Deliverable (Net / Public URL)
        </legend>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border border-line bg-surface p-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="grid size-10 shrink-0 place-items-center border border-accent bg-accent/10 font-mono text-xs font-bold text-accent">
              PDF
            </span>
            <div className="min-w-0">
              <span className="block text-xs font-medium text-foreground">
                {hasPdf ? 'Active PDF Deliverable' : 'No PDF attached'}
              </span>
              <span className="block truncate font-mono text-[11px] text-muted">
                {value.file_url || 'Enter a public HTTPS PDF URL or select a verified sample below.'}
              </span>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {hasPdf && (
              <>
                <a
                  href={value.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-8 items-center px-3 border border-accent/40 bg-accent/10 font-mono text-xs text-accent hover:bg-accent/20"
                >
                  View / Test PDF ↗
                </a>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onChange({ ...value, file_url: '' })}
                >
                  Clear
                </Button>
              </>
            )}
          </div>
        </div>

        <Input
          label="PDF File URL"
          type="url"
          placeholder="https://..."
          value={value.file_url ?? ''}
          onChange={(e) => onChange({ ...value, file_url: e.target.value })}
          error={errors.file_url}
          hint="Direct public HTTPS link to the downloadable .pdf document."
        />

        <div className="space-y-2 pt-2 border-t border-line">
          <span className="block font-mono text-[11px] uppercase tracking-wider text-muted">
            Quick-Attach Verified Sample PDFs From Net:
          </span>
          <div className="flex flex-wrap gap-2">
            {sampleNetPdfs.map((preset) => (
              <button
                key={preset.name}
                type="button"
                className="border border-line bg-surface px-2.5 py-1 text-left font-mono text-xs transition-colors hover:border-accent hover:text-accent"
                onClick={() =>
                  onChange({
                    ...value,
                    file_url: preset.url,
                    category: value.category || preset.category,
                  })
                }
              >
                + {preset.name}
              </button>
            ))}
          </div>
        </div>
      </fieldset>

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
