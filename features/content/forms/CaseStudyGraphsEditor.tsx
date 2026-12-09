"use client";
import Button from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import type { PartProps } from './CaseStudyLists';

export interface SeverityLevel {
  key: 'critical' | 'high' | 'medium' | 'low' | 'informative';
  label: string;
  range: string;
  color: string;
}

export const severityLevels: readonly SeverityLevel[] = [
  { key: 'critical', label: 'Critical', range: '9.0 - 10.0', color: '#DC2626' },
  { key: 'high', label: 'High', range: '7.0 - 8.9', color: '#EA580C' },
  { key: 'medium', label: 'Medium', range: '4.0 - 6.9', color: '#EAB308' },
  { key: 'low', label: 'Low', range: '0.1 - 3.9', color: '#16A34A' },
  { key: 'informative', label: 'Informative', range: '0.0', color: '#0284C7' },
];

const presetColors = ['#2563EB', '#DC2626', '#9333EA', '#D97706', '#0D9488', '#059669', '#DB2777', '#4F46E5'];

/** Renders an SVG donut chart given an array of slices with count and color. */
export function DonutChart({ slices, size = 130 }: { slices: { label: string; count: number; color: string }[]; size?: number }) {
  const total = slices.reduce((sum, s) => sum + (Number.isFinite(s.count) ? Math.max(0, s.count) : 0), 0);
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className="shrink-0">
      <circle cx="60" cy="60" r={radius} fill="none" stroke="currentColor" strokeWidth="18" className="text-line" />
      {total > 0 && slices.map((slice, i) => {
        const count = Math.max(0, slice.count || 0);
        if (count === 0) return null;
        const arc = (count / total) * circumference;
        const currentOffset = offset;
        offset += arc;
        return (
          <circle
            key={i}
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={slice.color}
            strokeWidth="18"
            strokeDasharray={`${arc} ${circumference - arc}`}
            strokeDashoffset={-currentOffset}
            transform="rotate(-90 60 60)"
            className="transition-all duration-300"
          />
        );
      })}
    </svg>
  );
}

const defaultCategories = [
  { category: 'Access Control', count: 2, color: '#2563EB' },
  { category: 'File Upload & XML', count: 2, color: '#DC2626' },
  { category: 'XSS Injection', count: 2, color: '#9333EA' },
  { category: 'Input & Schema Validation', count: 3, color: '#D97706' },
  { category: 'Information Disclosure', count: 1, color: '#0D9488' },
];

const defaultSeverities = { critical: 1, high: 3, medium: 4, low: 3, informative: 2 };

/** Editor for the 2 Case Study graphs: Issues by Category & Severity Distribution. */
export default function CaseStudyGraphsEditor({ value, set, errors }: PartProps) {
  const categories = value.category_metrics ?? [];
  const severities = value.severity_distribution ?? { critical: 0, high: 0, medium: 0, low: 0, informative: 0 };

  const loadDefaults = () => {
    set({
      category_metrics: defaultCategories.map((c) => ({ ...c })),
      severity_distribution: { ...defaultSeverities },
    });
  };

  const addCategory = () => {
    const nextColor = presetColors[categories.length % presetColors.length];
    set({ category_metrics: [...categories, { category: '', count: 1, color: nextColor }] });
  };

  const updateCategory = (idx: number, patch: Partial<(typeof categories)[number]>) => {
    set({
      category_metrics: categories.map((c, i) => (i === idx ? { ...c, ...patch } : c)),
    });
  };

  const removeCategory = (idx: number) => {
    set({ category_metrics: categories.filter((_, i) => i !== idx) });
  };

  const updateSeverity = (key: SeverityLevel['key'], val: number) => {
    set({
      severity_distribution: {
        ...severities,
        [key]: Math.max(0, val || 0),
      },
    });
  };

  const categorySlices = categories.map((c) => ({ label: c.category, count: c.count, color: c.color }));
  const severitySlices = severityLevels.map((s) => ({ label: s.label, count: severities[s.key] ?? 0, color: s.color }));

  return (
    <div className="space-y-8 rounded border border-line bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-mono text-sm font-semibold uppercase tracking-wider text-accent-strong">
            Case Study Vulnerability Metrics & Graphs
          </h3>
          <p className="mt-1 text-xs text-muted">
            Define issue categories and the 5-tier severity distribution to render executive donut graphs in the published dossier.
          </p>
        </div>
        <Button type="button" size="sm" variant="secondary" onClick={loadDefaults}>
          Load Default Metrics
        </Button>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        {/* GRAPH 1: Issues by Category */}
        <div className="flex flex-col rounded border border-line bg-surface-2 p-4">
          <div className="mb-4 flex items-center justify-between">
            <h4 className="font-mono text-xs font-semibold uppercase tracking-wide text-foreground">
              Graph 1: Issues by Category
            </h4>
            <Button type="button" size="sm" variant="secondary" onClick={addCategory}>
              + Add Category
            </Button>
          </div>

          <div className="mb-4 flex flex-col items-center gap-4 sm:flex-row sm:items-start">
            <DonutChart slices={categorySlices} />
            <div className="w-full flex-1 space-y-1.5 text-xs">
              {categories.length === 0 ? (
                <p className="py-4 text-center text-muted">No categories added yet. Click &ldquo;Add Category&rdquo; above.</p>
              ) : (
                categories.map((c, i) => (
                  <div key={i} className="flex items-center justify-between gap-2 border-b border-line/50 pb-1">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: c.color }} />
                      <span className="truncate text-foreground font-medium">{c.category || 'Untitled'}</span>
                    </div>
                    <span className="font-mono font-bold text-foreground">{c.count}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-auto space-y-2.5 border-t border-line pt-3">
            {categories.map((c, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  type="color"
                  value={c.color}
                  onChange={(e) => updateCategory(i, { color: e.target.value })}
                  className="size-8 cursor-pointer rounded border border-line bg-transparent p-0.5"
                  title="Pick category color"
                />
                <input
                  type="text"
                  placeholder="Category (e.g. Access Control)"
                  value={c.category}
                  onChange={(e) => updateCategory(i, { category: e.target.value })}
                  className="cye-input h-8 flex-1 text-xs"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Qty"
                  value={c.count}
                  onChange={(e) => updateCategory(i, { count: parseInt(e.target.value, 10) || 0 })}
                  className="cye-input h-8 w-16 text-center font-mono text-xs"
                />
                <Button type="button" size="sm" variant="ghost" onClick={() => removeCategory(i)} aria-label="Remove category">
                  ✕
                </Button>
              </div>
            ))}
          </div>
          {errors.category_metrics && <p className="mt-2 text-xs text-danger">{errors.category_metrics}</p>}
        </div>

        {/* GRAPH 2: Severity Distribution */}
        <div className="flex flex-col rounded border border-line bg-surface-2 p-4">
          <div className="mb-4">
            <h4 className="font-mono text-xs font-semibold uppercase tracking-wide text-foreground">
              Graph 2: Severity Distribution
            </h4>
            <span className="text-[11px] text-muted">Fixed 5 severity levels (red to green/blue)</span>
          </div>

          <div className="mb-4 flex flex-col items-center gap-4 sm:flex-row sm:items-start">
            <DonutChart slices={severitySlices} />
            <div className="w-full flex-1 space-y-2 text-xs">
              {severityLevels.map((s) => (
                <div key={s.key} className="flex items-center justify-between gap-2 border-b border-line/50 pb-1">
                  <div className="flex items-center gap-2">
                    <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: s.color }} />
                    <span className="text-foreground font-medium">{s.label}</span>
                    <span className="font-mono text-[10px] text-muted">({s.range})</span>
                  </div>
                  <span className="font-mono font-bold text-foreground">{severities[s.key] ?? 0}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-auto space-y-2 border-t border-line pt-3">
            {severityLevels.map((s) => (
              <div key={s.key} className="flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <span className="size-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                  <span className="font-medium text-foreground">{s.label} ({s.range})</span>
                </div>
                <input
                  type="number"
                  min="0"
                  value={severities[s.key] ?? 0}
                  onChange={(e) => updateSeverity(s.key, parseInt(e.target.value, 10) || 0)}
                  className="cye-input h-8 w-20 text-center font-mono text-xs"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
