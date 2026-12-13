"use client";
import { useState } from 'react';
import Tabs from '@/components/ui/Tabs';

export interface TagOption {
  value: string;
  label: string;
}

/** Scrollable checkbox list for selecting tag values inside one bounded box. */
export function SubServiceChecklist({
  label: title,
  hint,
  options,
  selectedValues,
  emptyMessage = 'No sub-services published yet.',
  error,
  onChange,
}: {
  label?: string;
  hint?: string;
  options: readonly TagOption[];
  selectedValues: readonly string[];
  emptyMessage?: string;
  error?: string;
  onChange: (next: string[]) => void;
}) {
  const merged = [
    ...options,
    ...selectedValues
      .filter((s) => !options.some((opt) => opt.value === s))
      .map((s) => ({ value: s, label: s })),
  ];
  return (
    <div>
      {title && <span className="cye-label block text-muted">{title}</span>}
      {hint && <p className="mt-1 text-[11px] text-subtle">{hint}</p>}
      <ul className="mt-2 max-h-52 space-y-1 overflow-y-auto border border-line bg-paper p-2.5">
        {merged.map((opt) => {
          const checked = selectedValues.includes(opt.value);
          return (
            <li key={opt.value}>
              <label className="flex cursor-pointer items-center gap-2.5 px-1.5 py-1 text-xs text-ink hover:bg-surface">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => {
                    const next = checked
                      ? selectedValues.filter((s) => s !== opt.value)
                      : [...selectedValues, opt.value];
                    onChange(next);
                  }}
                  className="h-3.5 w-3.5 accent-[var(--accent)]"
                />
                <span>{opt.label}</span>
              </label>
            </li>
          );
        })}
        {merged.length === 0 && (
          <li className="px-1.5 py-1 text-xs text-subtle">{emptyMessage}</li>
        )}
      </ul>
      {error && <p className="mt-1 text-xs text-danger">{error}</p>}
    </div>
  );
}

type TagCategory = 'services' | 'industries';

/** Single-box testimonial tag picker letting editors choose Service tags or Industry tags and tick their items. */
export function TestimonialTagBox({
  serviceOptions,
  industryOptions,
  services,
  industries,
  errors,
  onServicesChange,
  onIndustriesChange,
}: {
  serviceOptions: readonly TagOption[];
  industryOptions: readonly TagOption[];
  services: readonly string[];
  industries: readonly string[];
  errors?: { services?: string; industries?: string };
  onServicesChange: (next: string[]) => void;
  onIndustriesChange: (next: string[]) => void;
}) {
  const [category, setCategory] = useState<TagCategory>('services');
  const isServices = category === 'services';

  return (
    <div>
      <span className="cye-label block text-muted">Tags</span>
      <p className="mt-1 text-[11px] text-subtle">
        Choose Service tags or Industry tags, then tick items below.
      </p>
      <div className="mt-2">
        <Tabs
          label="Testimonial tag category"
          value={category}
          onChange={setCategory}
          tabs={[
            {
              value: 'services',
              label: services.length > 0 ? `Service tags (${services.length})` : 'Service tags',
            },
            {
              value: 'industries',
              label: industries.length > 0 ? `Industry tags (${industries.length})` : 'Industry tags',
            },
          ]}
        />
      </div>
      <SubServiceChecklist
        options={isServices ? serviceOptions : industryOptions}
        selectedValues={isServices ? services : industries}
        emptyMessage={isServices ? 'No services published yet.' : 'No industries available yet.'}
        error={isServices ? errors?.services : errors?.industries}
        onChange={isServices ? onServicesChange : onIndustriesChange}
      />
    </div>
  );
}
