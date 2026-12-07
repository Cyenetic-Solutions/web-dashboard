import { Input, Select } from '@/components/ui/Field';
import type { FormProps } from './types';

const severities = [
  { value: 'Critical', label: 'Critical' },
  { value: 'High', label: 'High' },
  { value: 'Medium', label: 'Medium' },
  { value: 'Low', label: 'Low' },
] as const;

/** CVE advisory editor for the public R&D advisories log. */
export default function CveForm({ value, onChange, errors }: FormProps<'cves'>) {
  const set = (patch: Partial<typeof value>) => onChange({ ...value, ...patch });
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="CVE ID"
          required
          maxLength={40}
          value={value.cve_id}
          onChange={(e) => set({ cve_id: e.target.value })}
          error={errors.cve_id}
          placeholder="CVE-2026-0001"
        />
        <Input
          label="Disclosure date"
          type="date"
          required
          value={value.disclosure_date}
          onChange={(e) => set({ disclosure_date: e.target.value })}
          error={errors.disclosure_date}
        />
      </div>
      <Input
        label="Vulnerability title"
        required
        maxLength={300}
        value={value.title}
        onChange={(e) => set({ title: e.target.value })}
        error={errors.title}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <Select
          label="Severity"
          required
          options={severities}
          value={value.severity}
          onChange={(e) => set({ severity: e.target.value as typeof value.severity })}
          error={errors.severity}
        />
        <Input
          label="CVSS score"
          required
          maxLength={20}
          value={value.cvss_score}
          onChange={(e) => set({ cvss_score: e.target.value })}
          error={errors.cvss_score}
          placeholder="9.8"
        />
        <Input
          label="Sort order"
          type="number"
          min={0}
          value={String(value.sort_order)}
          onChange={(e) => set({ sort_order: Math.max(0, Number(e.target.value) || 0) })}
        />
      </div>
      <Input
        label="Affected system"
        required
        maxLength={200}
        value={value.affected_system}
        onChange={(e) => set({ affected_system: e.target.value })}
        error={errors.affected_system}
      />
      <Input
        label="NIST NVD URL"
        type="url"
        required
        value={value.nvd_url}
        onChange={(e) => set({ nvd_url: e.target.value })}
        error={errors.nvd_url}
        placeholder="https://nvd.nist.gov/vuln/detail/CVE-..."
      />
      <Input
        label="CVE.org URL"
        type="url"
        required
        value={value.cve_org_url}
        onChange={(e) => set({ cve_org_url: e.target.value })}
        error={errors.cve_org_url}
        placeholder="https://www.cve.org/CVERecord?id=CVE-..."
      />
    </div>
  );
}
