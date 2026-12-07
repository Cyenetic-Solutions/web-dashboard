import { z } from 'zod';
import { partnershipPageJson } from './partnership-page.schema';
import { siteCopyJson } from './site-copy.schema';
const text = z.string().trim().min(1).max(10000);
const short = (max: number) => z.string().trim().min(1, 'Required').max(max);
const optional = (max: number) => z.string().trim().max(max);
const https = z.url().startsWith('https://', 'Use an https:// URL');
/** The local dev API or MinIO (./run.sh) serves uploads from http://localhost; accepted only outside production builds. */
const allowLoopbackHttp = process.env.NODE_ENV !== 'production';
const localPublicFile = /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?(\/files\/public\/[a-zA-Z0-9_-]+)$/;
/** Rewrites local `/files/public/<id>` URLs to the configured https API origin in production builds. */
export function normalizeMediaUrl(value: unknown): unknown {
  if (typeof value !== 'string' || allowLoopbackHttp) return value;
  const match = localPublicFile.exec(value.trim());
  if (!match?.[1]) return value;
  const base = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/+$/, '');
  return /^https:\/\//i.test(base) ? `${base}${match[1]}` : value;
}
/** True for an https URL, or a loopback http URL during local development. */
export function isImageUrl(url: string) {
  return /^https:\/\//i.test(url) || (allowLoopbackHttp && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(url));
}
const imageUrl = z.preprocess(normalizeMediaUrl, z.url().refine(isImageUrl, 'Use an https:// URL'));
export const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and single hyphens').max(100);
export const kinds = [
  'services', 'posts', 'case-studies', 'reports', 'team',
  'cyber-news', 'handbooks', 'whitepapers', 'webinars', 'methodology',
  'partnerships', 'careers', 'testimonials', 'industries', 'cves', 'compliance', 'strategic-readiness', 'partnership-pages', 'site-copy',
] as const;
export const kindSchema = z.enum(kinds);
/** Workflow states. `on_hold` and `approved` are editorial states that stay hidden from the public site like drafts. */
export const statusSchema = z.enum(['draft', 'in_review', 'on_hold', 'approved', 'scheduled', 'published', 'archived']);
/** States a Content Editor may save without publish permission. */
export const editorStatuses: readonly ContentStatus[] = ['draft', 'in_review', 'on_hold'];
export type ContentStatus = z.infer<typeof statusSchema>;

/** Public image reference with required alt text. */
export const imageSchema = z.object({ url: imageUrl, alt: short(200) }).strict();
export type ImageRef = z.infer<typeof imageSchema>;
const image = imageSchema.nullable().default(null);
const list = <T extends z.ZodType>(item: T, max: number) => z.array(item).max(max).default([]);
const tag = z.string().trim().toLowerCase().min(1).max(40);
const uniqueTags = (tags: string[]) => new Set(tags).size === tags.length;

const faq = z.object({ question: text, answer: text });
const offering = z.object({
  slug,
  title: text,
  description: text,
  coverage: z.array(text).max(30).optional(),
  definition: text.optional(),
  reasons: z.array(text).max(20).optional(),
  duration: text.optional(),
  reportSlugs: z.array(text).max(20).optional(),
  faqs: z.array(faq).max(20).optional(),
});
const service = offering.extend({ standards: z.array(text).max(30), subDomains: z.array(offering).max(100), displayTitle: optional(100).optional(), headline: optional(200).optional(), tag: optional(100).optional() })
  .refine((data) => new Set(data.subDomains.map((item) => item.slug)).size === data.subDomains.length, 'Duplicate sub-domain slugs');

const post = z.object({
  title: short(160), summary: short(500), cover_image: image,
  publish_date: z.iso.date('Use a valid date').nullable().default(null),
  content_markdown: text, category: short(60), tags: list(tag, 10).refine(uniqueTags, 'Tags must be unique'),
  author: optional(120).default(''), is_featured: z.boolean(),
  seo_title: optional(70).default(''), seo_description: optional(160).default(''),
  file_url: z.preprocess(normalizeMediaUrl, optional(500)).default(''), video_url: z.preprocess(normalizeMediaUrl, optional(500)).default(''),
}).strict();

const testimonialPhoto = z.preprocess(
  (value) => (typeof value === 'string' ? { url: value, alt: 'Testimonial photo' } : value),
  image,
);
/** Case-study testimonial shown as a person quote. */
export const testimonialSchema = z.object({ quote: short(500), name: short(120), designation: short(120), company: optional(120), photo: testimonialPhoto }).strict();
/** Engagement item such as "Web Application Pentesting". */
export const engagementItemSchema = z.object({ title: short(120), description: optional(300) }).strict();
/** External review or reference link. */
export const reviewSchema = z.object({ name: short(120), url: https }).strict();
export const companySizes = ['1-10', '11-50', '51-200', '201-1000', '1000+'] as const;
export const caseStudySectors = [
  'B2B SaaS & Cloud',
  'FinTech & BFSI',
  'AI & LLM Apps',
  'HealthTech',
  'E-Commerce',
  'EdTech',
  'Web3 & Crypto',
  'Technology & Software',
  'Telecommunications',
  'Energy & Utilities',
  'Government & Public',
  'Other Industries',
] as const;
/** Track or layer in solution architecture. */
export const trackSchema = z.object({
  title: short(120),
  description: optional(500).default(''),
  tags: list(short(50), 10).default([]),
}).strict();
/** Why automated scans came back clean comparison item. */
export const scanComparisonSchema = z.object({
  control: short(120),
  automated_saw: short(500),
  cyenetic_exploited: short(500),
}).strict();
/** Key finding item with technical root cause and exploitation path. */
export const keyFindingSchema = z.object({
  title: short(200),
  severity: short(50),
  cvss: optional(20).default(''),
  root_cause: optional(2000).default(''),
  exploitation_path: optional(2000).default(''),
}).strict();
/** Remediation benefit item. */
export const remediationBenefitSchema = z.object({
  title: short(120),
  description: optional(500).default(''),
}).strict();
/** Category metric item for issues by category graph. */
export const categoryMetricSchema = z.object({
  category: short(100),
  count: z.number().int().min(0).default(0),
  color: short(50).default('#2563EB'),
}).strict();
/** 5 fixed severity levels distribution. */
export const severityDistributionSchema = z.object({
  critical: z.number().int().min(0).default(0),
  high: z.number().int().min(0).default(0),
  medium: z.number().int().min(0).default(0),
  low: z.number().int().min(0).default(0),
  informative: z.number().int().min(0).default(0),
}).strict();
// Not strict: records saved with the earlier four-part outline load and drop the retired keys on the next save.
const caseStudyFields = z.object({
  title: short(160), tagline: optional(200).default(''), cover_image: image,
  client_display_name: short(120), is_anonymized: z.boolean(),
  sector: optional(100).default(''),
  company_quote: optional(500).default(''), company_overview: optional(2000).default(''),
  company_address: optional(200).default(''), company_size: z.enum(companySizes).nullable().default(null),
  test_types: list(short(60), 12),
  sub_services: list(short(100), 50),
  requirement_markdown: optional(10000).default(''),
  requirement_points: z.preprocess(
    (value) => (typeof value === 'number' ? Array.from({ length: value }, (_, i) => `Point ${i + 1}`) : value),
    list(short(300), 10),
  ),
  engagement_items: list(engagementItemSchema, 10),
  solution_markdown: optional(10000).default(''),
  tracks: list(trackSchema, 10).default([]),
  clean_scans_markdown: optional(10000).default(''),
  scan_comparisons: list(scanComparisonSchema, 10).default([]),
  findings_summary: optional(5000).default(''),
  key_findings: list(keyFindingSchema, 20).default([]),
  category_metrics: list(categoryMetricSchema, 30).default([]),
  severity_distribution: severityDistributionSchema.default({
    critical: 0, high: 0, medium: 0, low: 0, informative: 0,
  }),
  result_markdown: optional(10000).default(''),
  remediations: list(remediationBenefitSchema, 10).default([]),
  business_outcomes: optional(5000).default(''),
  testimonials: list(testimonialSchema, 4),
  reviews: list(reviewSchema, 4),
});
const caseStudy = caseStudyFields.superRefine((data, ctx) => {
  const need = (ok: boolean, path: string, message: string) => { if (!ok) ctx.addIssue({ code: 'custom', path: [path], message }); };
  need(data.tagline.length > 0, 'tagline', 'Required');
  need(data.company_overview.length > 0, 'company_overview', 'Required');
  need(data.requirement_markdown.length > 0, 'requirement_markdown', 'Required');
  need(data.requirement_points.length > 0, 'requirement_points', 'Add at least one requirement point');
  need(data.engagement_items.length > 0, 'engagement_items', 'Add at least one engagement item');
});

const report = z.object({
  title: text, description: text, category: text, is_gated: z.boolean(),
  file_url: z.preprocess(normalizeMediaUrl, optional(500)).default(''), cover_image: image,
}).strict();
const team = z.object({
  title: short(120), designation: short(120), bio: text,
  image_url: imageUrl.nullable(), image_alt: optional(200).default(''), linkedin_url: https.nullable(),
  show_on_site: z.boolean().default(true),
  sort_order: z.number().int().nonnegative(),
}).strict();
const partnership = z.object({
  title: short(160),
  tag: short(300),
  summary: text,
  sort_order: z.number().int().nonnegative().default(0),
}).strict();
const career = z.object({
  title: short(160),
  employment_type: short(80),
  location: optional(120).default('Remote'),
  summary: text,
  requirements: text,
  sort_order: z.number().int().nonnegative().default(0),
}).strict();
const testimonialDoc = z.object({
  title: short(160),
  role: short(160),
  company: optional(160).default(''),
  quote: text,
  photo: image,
  services: list(short(120), 30),
  sort_order: z.number().int().nonnegative().default(0),
}).strict();
const industryDoc = z.object({
  title: short(120),
  headline: short(300),
  summary: short(1000),
  focus_areas: list(short(160), 15),
  compliance: list(short(80), 15),
  sort_order: z.number().int().nonnegative().default(0),
}).strict();
const cveDoc = z.object({
  cve_id: short(40),
  title: short(300),
  severity: z.enum(['Critical', 'High', 'Medium', 'Low']),
  cvss_score: short(20),
  affected_system: short(200),
  disclosure_date: z.iso.date(),
  nvd_url: https,
  cve_org_url: https,
  sort_order: z.number().int().nonnegative().default(0),
}).strict();
const complianceDoc = z.object({
  title: short(160),
  framework_label: short(120),
  hero_title: short(240),
  hero_subtitle: short(1000),
  why_paragraphs: list(text, 10),
  who_needs_paragraph: text,
  scope_paragraph: text,
  what_we_test: list(text, 20),
  what_we_dont: list(text, 20),
  mapping_rows: z.array(z.object({ requirement: short(200), whatWeTest: text, evidence: text }).strict()).max(20).default([]),
  faqs: z.array(z.object({ question: text, answer: text }).strict()).max(20).default([]),
  sort_order: z.number().int().nonnegative().default(0),
}).strict();
const strategicDoc = z.object({
  title: short(160),
  hero_title: short(240),
  hero_subtitle: short(1000),
  cost_title: short(240),
  cost_intro: text,
  skipping_costs: z.array(z.object({ title: short(200), description: text }).strict()).max(10).default([]),
  other_side_intro: text,
  other_side_questions: z.array(z.object({ stakeholder: short(200), question: text }).strict()).max(10).default([]),
  when_items: z.array(z.object({ title: short(200), timing: short(200), description: text }).strict()).max(10).default([]),
  what_we_test: list(text, 20),
  faqs: z.array(z.object({ question: text, answer: text }).strict()).max(20).default([]),
  sort_order: z.number().int().nonnegative().default(0),
}).strict();

const base = { slug, status: statusSchema, version: z.number().int().nonnegative() };
const documentSchema = (caseStudyData: typeof caseStudyFields) => z.discriminatedUnion('kind', [
  z.object({ ...base, kind: z.literal('services'), data: service }).strict(),
  z.object({ ...base, kind: z.literal('posts'), data: post }).strict(),
  z.object({ ...base, kind: z.literal('case-studies'), data: caseStudyData }).strict(),
  z.object({ ...base, kind: z.literal('reports'), data: report }).strict(),
  z.object({ ...base, kind: z.literal('team'), data: team }).strict(),
  z.object({ ...base, kind: z.literal('cyber-news'), data: post }).strict(),
  z.object({ ...base, kind: z.literal('handbooks'), data: post }).strict(),
  z.object({ ...base, kind: z.literal('whitepapers'), data: post }).strict(),
  z.object({ ...base, kind: z.literal('webinars'), data: post }).strict(),
  z.object({ ...base, kind: z.literal('methodology'), data: post }).strict(),
  z.object({ ...base, kind: z.literal('partnerships'), data: partnership }).strict(),
  z.object({ ...base, kind: z.literal('careers'), data: career }).strict(),
  z.object({ ...base, kind: z.literal('testimonials'), data: testimonialDoc }).strict(),
  z.object({ ...base, kind: z.literal('industries'), data: industryDoc }).strict(),
  z.object({ ...base, kind: z.literal('cves'), data: cveDoc }).strict(),
  z.object({ ...base, kind: z.literal('compliance'), data: complianceDoc }).strict(),
  z.object({ ...base, kind: z.literal('strategic-readiness'), data: strategicDoc }).strict(),
  z.object({ ...base, kind: z.literal('partnership-pages'), data: z.object({ title: short(160), content_json: partnershipPageJson }).strict() }).strict(),
  z.object({ ...base, kind: z.literal('site-copy'), data: z.object({ title: short(160), content_json: siteCopyJson }).strict() }).strict(),
]).refine((item) => item.kind !== 'services' || item.slug === item.data.slug, 'Domain slug must match record slug');
export const contentInput = documentSchema(caseStudy);
/**
 * Stored records as read back from the API. Case studies saved by the live API's older schema have no tagline,
 * overview or requirement fields; they still load (with empty defaults) so staff can complete them, and the
 * stricter `contentInput` applies when they are saved.
 */
export const storedContent = documentSchema(caseStudyFields);
/** Validated CMS document; a version of zero creates a record. */
export type ContentInput = z.infer<typeof contentInput>;
/** Versioned CMS record and immutable audit snapshot contract. */
export type ContentRecord = ContentInput & { updatedAt: string };
export type ContentKind = z.infer<typeof kindSchema>;
export interface AuditEntry { id: string; actor: string; action: string; record: ContentRecord; createdAt: string }
