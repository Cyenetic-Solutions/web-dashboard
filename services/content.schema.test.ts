import { describe, expect, it, vi } from 'vitest';
import { contentInput, isImageUrl, storedContent } from './content.schema';
import partnershipPageTemplate from '../features/content/partnership-page.template.json';
import siteCopyTemplate from '../features/content/site-copy.template.json';

const caseStudy = (data: Record<string, unknown>) => ({ kind: 'case-studies', slug: 'fintech-app', status: 'draft', version: 1, data });
const complete = {
  title: 'Securing a fintech app', tagline: 'Web and Android testing before launch', cover_image: null, client_display_name: 'Tier-1 Asian Bank', is_anonymized: true,
  company_quote: '', company_overview: 'Regional digital bank.', company_address: 'Dhaka, Bangladesh', company_size: '201-1000', test_types: ['Web Application', 'Android'],
  requirement_markdown: 'They needed **independent** assurance.', requirement_points: ['Validating the security posture of their web & Android applications'],
  engagement_items: [{ title: 'Web Application Pentesting', description: '' }], testimonials: [], reviews: [{ name: 'Clutch', url: 'https://clutch.co/profile/cyenetic' }],
};

describe('case study contract', () => {
  it('accepts a complete case study', () => {
    expect(contentInput.safeParse(caseStudy(complete)).success).toBe(true);
  });
  it('requires tagline, overview, requirement text, at least one point and one engagement item', () => {
    const result = contentInput.safeParse(caseStudy({ ...complete, tagline: '', company_overview: '', requirement_markdown: '', requirement_points: [], engagement_items: [] }));
    expect(result.success).toBe(false);
    const paths = result.error?.issues.map((i) => i.path.join('.'));
    expect(paths).toEqual(expect.arrayContaining(['data.tagline', 'data.company_overview', 'data.requirement_markdown', 'data.requirement_points', 'data.engagement_items']));
  });
  it('caps people and reviews at four and only accepts https review links', () => {
    const person = { quote: 'Thorough work.', name: 'A. Rahman', designation: 'CISO', company: '', photo: null };
    expect(contentInput.safeParse(caseStudy({ ...complete, testimonials: Array(5).fill(person) })).success).toBe(false);
    expect(contentInput.safeParse(caseStudy({ ...complete, reviews: [{ name: 'Old', url: 'http://example.com' }] })).success).toBe(false);
  });
  it('loads a record saved with the earlier four-part outline and drops the retired keys', () => {
    const legacy = { title: 'Old', client_display_name: 'Moniker', is_anonymized: true, sector: 'Finance', engagement: 'e', challenge: 'c', scope: 's', outcome: 'o', findings: { Critical: 1, High: 0, Medium: 0, Low: 0 } };
    const parsed = contentInput.parse({ ...caseStudy(legacy), data: { ...legacy, tagline: 't', company_overview: 'o', requirement_markdown: 'r', requirement_points: ['p'], engagement_items: [{ title: 'Web', description: '' }] } });
    expect(parsed.data).not.toHaveProperty('challenge');
    expect(parsed.data).toMatchObject({ test_types: [], reviews: [], company_size: null });
  });
  it('reads a case study stored by the live API schema, but still requires the new fields to save it', () => {
    const live = { title: 'Old', client_display_name: 'Moniker', is_anonymized: true, sector: 'Finance', engagement: 'e', challenge: 'c', scope: 's', outcome: 'o', findings: { Critical: 1, High: 0, Medium: 0, Low: 0 } };
    const stored = storedContent.parse(caseStudy(live));
    expect(stored.data).toMatchObject({ title: 'Old', tagline: '', requirement_points: [] });
    expect(contentInput.safeParse(caseStudy(live)).success).toBe(false);
  });
  it('gracefully handles legacy number requirement_points and string testimonial photos', () => {
    const legacyPayload = {
      ...complete,
      requirement_points: 3,
      testimonials: [
        { quote: 'Good job', name: 'A. Rahman', designation: 'CISO', company: 'Client', photo: 'https://example.com/photo.png' },
      ],
    };
    const stored = storedContent.parse(caseStudy(legacyPayload));
    if (stored.kind !== 'case-studies') throw new Error('Expected case study');
    expect(Array.isArray(stored.data.requirement_points)).toBe(true);
    expect(stored.data.requirement_points).toHaveLength(3);
    expect(stored.data.testimonials[0]?.photo).toEqual({ url: 'https://example.com/photo.png', alt: 'Testimonial photo' });
  });
});

describe('post contract', () => {
  const post = { title: 'OAuth pitfalls', summary: 'What we keep finding', content_markdown: 'Body', category: 'Research', is_featured: false };
  it('fills defaults for posts saved before covers, tags and SEO existed', () => {
    const parsed = contentInput.parse({ kind: 'posts', slug: 'oauth', status: 'published', version: 3, data: post });
    expect(parsed.data).toMatchObject({ cover_image: null, publish_date: null, tags: [], author: '', seo_title: '' });
  });
  it('rejects duplicate tags, more than ten tags and a cover without alt text', () => {
    const parse = (data: Record<string, unknown>) => contentInput.safeParse({ kind: 'posts', slug: 'oauth', status: 'draft', version: 0, data: { ...post, ...data } }).success;
    expect(parse({ tags: ['oauth', 'OAuth'] })).toBe(false);
    expect(parse({ tags: Array.from({ length: 11 }, (_, i) => `t${i}`) })).toBe(false);
    expect(parse({ cover_image: { url: 'https://cdn.example.com/a.png', alt: '' } })).toBe(false);
    expect(parse({ cover_image: { url: 'https://cdn.example.com/a.png', alt: 'Diagram' }, publish_date: '2026-10-11' })).toBe(true);
  });
});

describe('team profile contract', () => {
  const member = { kind: 'team', slug: 'farhan-zahedi', status: 'draft', version: 0, data: {
    title: 'Farhan Zahedi', designation: 'Managing Director', bio: 'Biography', image_url: null,
    image_alt: '', linkedin_url: null, show_on_site: true, sort_order: 0,
  } };
  it('accepts person profile fields and rejects removed sections', () => {
    expect(contentInput.safeParse(member).success).toBe(true);
    for (const retired of ['department', 'certifications', 'skills', 'links'] as const) {
      expect(contentInput.safeParse({ ...member, data: { ...member.data, [retired]: [] } }).success).toBe(false);
    }
  });
});

describe('partnership page contract', () => {
  const document = { copy: { title: 'Partners' }, profiles: [], models: [], deliveryStandards: [], safeguards: [], onboardingSteps: [], faqs: [] };
  const input = (content_json: string) => ({ kind: 'partnership-pages', slug: 'partnership', status: 'draft', version: 0, data: { title: 'Partnership Page', content_json } });
  it('accepts a valid page document and rejects malformed or incomplete JSON', () => {
    expect(contentInput.safeParse(input(JSON.stringify(partnershipPageTemplate))).success).toBe(true);
    expect(contentInput.safeParse(input(JSON.stringify(document))).success).toBe(true);
    expect(contentInput.safeParse(input(JSON.stringify({ ...document, applicationOptions: { categories: [], models: [], opportunities: [] } }))).success).toBe(true);
    expect(contentInput.safeParse(input('{invalid')).success).toBe(false);
    expect(contentInput.safeParse(input(JSON.stringify({ ...document, profiles: [{ title: 'Missing slug' }] }))).success).toBe(false);
    expect(contentInput.safeParse(input(JSON.stringify({ ...document, copy: { callHref: 'javascript:alert(1)' } }))).success).toBe(false);
  });
});

describe('site copy contract', () => {
  const input = (content_json: string) => ({ kind: 'site-copy', slug: 'site', status: 'draft', version: 0, data: { title: 'Site Copy', content_json } });
  it('accepts grouped strings and rejects invalid values and unsafe destinations', () => {
    expect(contentInput.safeParse(input(JSON.stringify(siteCopyTemplate))).success).toBe(true);
    expect(contentInput.safeParse(input(JSON.stringify({ home_page: { title: 'Security testing', contactHref: '/contact' } }))).success).toBe(true);
    expect(contentInput.safeParse(input('{bad')).success).toBe(false);
    expect(contentInput.safeParse(input(JSON.stringify({ home_page: { contactHref: 'javascript:alert(1)' } }))).success).toBe(false);
  });
});

describe('isImageUrl', () => {
  it('accepts https and, outside production, local MinIO URLs only', () => {
    expect(isImageUrl('https://cdn.example.com/a.png')).toBe(true);
    expect(isImageUrl('http://localhost:9000/cyenetic-public/blog-cover/a.png')).toBe(true);
    expect(isImageUrl('http://127.0.0.1:9000/a.png')).toBe(true);
    expect(isImageUrl('http://evil.example/a.png')).toBe(false);
    expect(isImageUrl('http://localhost.evil.example/a.png')).toBe(false);
    expect(isImageUrl('javascript:alert(1)')).toBe(false);
  });

  it('normalizes local /files/public URLs to NEXT_PUBLIC_API_URL in production mode', async () => {
    vi.resetModules();
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('NEXT_PUBLIC_API_URL', 'https://api.cyenetic.com');
    try {
      const prodSchema = await import('./content.schema');
      const parsed = prodSchema.contentInput.parse({
        kind: 'posts', slug: 'oauth', status: 'draft', version: 0,
        data: {
          title: 'OAuth', summary: 'Summary', content_markdown: 'Body', category: 'Research', is_featured: false,
          cover_image: { url: 'http://localhost:4000/files/public/51b8258a-658b-4e28-b42e-202f580db50b', alt: 'Cover' },
        },
      });
      if (parsed.kind !== 'posts') throw new Error('Expected post');
      expect(parsed.data.cover_image?.url).toBe('https://api.cyenetic.com/files/public/51b8258a-658b-4e28-b42e-202f580db50b');
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });
});
