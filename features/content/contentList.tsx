/* eslint-disable @next/next/no-img-element -- previews show editor-supplied https URLs; next/image would need every host allow-listed. */
import type { ReactNode } from 'react';
import { Pill, type Tone } from '@/components/ui/Badge';
import type { Column } from '@/components/ui/DataList';
import { formatDate, label } from '@/components/format';
import type { ContentRecord } from '@/services/api';
import type { ContentStatus } from '@/services/content.schema';

/** Status pill tones shared by the list and editor. */
export const statusTones: Record<ContentStatus, Tone> = {
  draft: 'neutral', in_review: 'info', on_hold: 'warning', approved: 'accent', scheduled: 'warning', published: 'success', archived: 'subtle',
};

/** Everything a staff member might search a record by: title, slug and the kind's descriptive fields. */
export function searchText(r: ContentRecord) {
  const parts: (string | null | undefined)[] = [r.data.title, r.slug];
  switch (r.kind) {
    case 'posts':
    case 'cyber-news':
    case 'handbooks':
    case 'whitepapers':
    case 'webinars':
    case 'methodology': parts.push(r.data.summary, r.data.category, r.data.author, ...r.data.tags); break;
    case 'case-studies': parts.push(r.data.tagline, r.data.client_display_name, r.data.sector, r.data.company_address, ...r.data.test_types, ...r.data.engagement_items.map((e) => e.title)); break;
    case 'team': parts.push(r.data.designation); break;
    case 'services': parts.push(r.data.description, ...r.data.subDomains.map((s) => s.title)); break;
    case 'reports': parts.push(r.data.description, r.data.category); break;
    case 'partnerships': parts.push(r.data.tag, r.data.summary); break;
    case 'careers': parts.push(r.data.employment_type, r.data.location, r.data.summary, r.data.requirements); break;
    case 'testimonials': parts.push(r.data.role, r.data.company, r.data.quote); break;
    case 'industries': parts.push(r.data.headline, r.data.summary, ...r.data.compliance); break;
    case 'cves': parts.push(r.data.cve_id, r.data.severity, r.data.affected_system, r.data.cvss_score); break;
    case 'compliance': parts.push(r.data.framework_label, r.data.hero_title, r.data.hero_subtitle); break;
    case 'strategic-readiness': parts.push(r.data.hero_title, r.data.hero_subtitle, r.data.cost_title); break;
    case 'about-us': parts.push(r.data.company_profile_url); break;
    case 'partnership-pages': parts.push(r.data.content_json); break;
    case 'site-copy': parts.push(r.data.content_json); break;
  }
  return parts.filter(Boolean).join(' ').toLowerCase();
}

/** Thumbnail URL and alt text for kinds that carry an image. */
function thumb(r: ContentRecord) {
  if (r.kind === 'team' && r.data.image_url) return { url: r.data.image_url, alt: r.data.image_alt };
  if (r.kind === 'testimonials' && r.data.photo) return r.data.photo;
  if ('cover_image' in r.data) return r.data.cover_image;
  return null;
}

/** Secondary line under the title. */
function subtitle(r: ContentRecord) {
  switch (r.kind) {
    case 'posts':
    case 'cyber-news':
    case 'handbooks':
    case 'whitepapers':
    case 'webinars':
    case 'methodology': return [r.data.category, r.data.tags.slice(0, 3).map((t) => `#${t}`).join(' ')].filter(Boolean).join(' · ');
    case 'case-studies': return [r.data.client_display_name, r.data.sector, r.slug].filter(Boolean).join(' · ') || r.data.tagline || '';
    case 'reports': return [r.data.category, r.data.file_url ? 'PDF deliverable' : 'No PDF attached', r.data.is_gated ? 'Email-gated' : 'Public download'].filter(Boolean).join(' · ');
    case 'team': return [r.data.designation, r.data.show_on_site ? '' : 'hidden from site'].filter(Boolean).join(' · ');
    case 'partnerships': return r.data.tag;
    case 'careers': return [r.data.location, r.data.employment_type].filter(Boolean).join(' · ');
    case 'testimonials': return [r.data.role, r.data.company].filter(Boolean).join(' · ');
    case 'industries': return r.data.compliance.slice(0, 3).join(' · ') || r.data.headline;
    case 'cves': return [r.data.cve_id, `${r.data.severity} (${r.data.cvss_score})`, r.data.affected_system].filter(Boolean).join(' · ');
    case 'compliance': return [r.data.framework_label, r.data.hero_title].filter(Boolean).join(' · ');
    case 'strategic-readiness': return r.data.hero_subtitle;
    case 'about-us': return r.data.company_profile_url ? 'Company profile PDF attached' : 'No PDF attached';
    case 'partnership-pages': return 'Editable public page configuration';
    case 'site-copy': return 'Shared page and component copy bundle';
    default: return '';
  }
}

function TitleCell({ r }: { r: ContentRecord }) {
  const image = thumb(r);
  const hasImage = r.kind !== 'services';
  const isFeatured = 'is_featured' in r.data && r.data.is_featured;
  return <span className="flex min-w-0 items-center gap-3">
    {r.kind === 'reports' ? (
      <span className="grid shrink-0 place-items-center h-10 w-16 border border-line bg-surface-2 font-mono text-[11px] font-bold text-accent uppercase">
        PDF
      </span>
    ) : hasImage && <span className={`grid shrink-0 place-items-center overflow-hidden border border-line bg-surface-2 ${r.kind === 'team' ? 'size-10' : 'h-10 w-16'}`}>
      {image ? <img src={image.url} alt={image.alt} className="size-full object-cover" /> : <span aria-hidden="true" className="font-mono text-[10px] text-subtle">—</span>}</span>}
    <span className="min-w-0 max-w-[15rem] md:max-w-[18rem] lg:max-w-[21rem] xl:max-w-[26rem]">
      <span className="block font-medium line-clamp-2">{r.data.title}{isFeatured && <span className="ml-2 text-accent" aria-label="Featured">★</span>}</span>
      <span className="flex min-w-0 items-center gap-2 text-xs text-muted">
        <span className="truncate">{subtitle(r)}</span>
        {r.kind === 'reports' && r.data.file_url && (
          <a
            href={r.data.file_url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[11px] text-accent underline hover:opacity-80"
            onClick={(e) => e.stopPropagation()}
          >
            Open PDF ↗
          </a>
        )}
      </span>
    </span>
  </span>;
}

/** List columns for a collection; `actions` renders the per-row buttons. */
export function columns(actions: (r: ContentRecord) => ReactNode): Column<ContentRecord>[] {
  return [
    { key: 'title', header: 'Title', primary: true, cell: (r) => <TitleCell r={r} /> },
    { key: 'status', header: 'Status', className: 'whitespace-nowrap', cell: (r) => <Pill tone={statusTones[r.status]}>{label(r.status)}</Pill> },
    { key: 'date', header: 'Date', mono: true, className: 'whitespace-nowrap', cell: (r) => 'publish_date' in r.data && r.data.publish_date ? formatDate(`${r.data.publish_date}T12:00:00`) : formatDate(r.updatedAt, true) },
    { key: 'version', header: 'Version', mono: true, hideOnMobile: true, className: 'whitespace-nowrap', cell: (r) => `v${r.version}` },
    { key: 'action', header: 'Actions', className: 'whitespace-nowrap text-right', cell: actions },
  ];
}
