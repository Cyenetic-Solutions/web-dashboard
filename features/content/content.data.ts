import type { ContentInput, ContentKind } from '@/services/content.schema';
import partnershipPageTemplate from './partnership-page.template.json';
import siteCopyTemplate from './site-copy.template.json';
/** Editable starter payloads mirror the backend contracts; no fabricated records are persisted. */
export function newDocument(kind: ContentKind): ContentInput {
  const base = { slug: 'new-record', status: 'draft', version: 0 } as const;
  switch (kind) {
    case 'services': return { ...base, kind, data: { slug: 'new-record', title: 'New domain', description: 'Describe this domain', standards: ['PTES'], subDomains: [] } };
    case 'posts': return { ...base, kind, data: { title: 'New article', summary: 'Article subtitle', cover_image: null, publish_date: null, content_markdown: 'Write the article here',
      category: 'Research', tags: [], author: '', is_featured: false, seo_title: '', seo_description: '', file_url: '', video_url: '' } };
    case 'case-studies': return { ...base, kind, data: { title: 'New case study', tagline: '', cover_image: null, client_display_name: 'Approved moniker', is_anonymized: true, sector: '',
      company_quote: '', company_overview: '', company_address: '', company_size: null, test_types: [], scope_markdown: '', sub_services: [], requirement_markdown: '',
      requirement_points: [], engagement_items: [],
      solution_type: 'Grey-Box Pentest', solution_markdown: '', tracks: [], clean_scans_markdown: '', scan_comparisons: [],
      findings_summary: '', key_findings: [],
      category_metrics: [
        { category: 'Access Control', count: 2, color: '#2563EB' },
        { category: 'File Upload & XML', count: 2, color: '#DC2626' },
        { category: 'XSS Injection', count: 2, color: '#9333EA' },
        { category: 'Input & Schema Validation', count: 3, color: '#D97706' },
        { category: 'Information Disclosure', count: 1, color: '#0D9488' },
      ],
      severity_distribution: { critical: 1, high: 3, medium: 3, low: 1, informative: 2 },
      result_markdown: '', remediations: [], business_outcomes: '',
      testimonials: [], reviews: [] } };
    case 'reports': return { ...base, kind, data: { title: 'New sample report', description: 'Sample pentest report overview', category: 'Sample Pentest Report', report_type: 'sample-audit-report', is_gated: false, file_url: 'https://www.offsec.com/reports/sample-penetration-testing-report.pdf', cover_image: null } };
    case 'team': return { ...base, kind, data: { title: 'Full name', designation: 'Role', address: '', bio: 'Biography', image_url: null, image_alt: '', linkedin_url: null,
      show_on_site: true, sort_order: 0 } };
    case 'cyber-news': return { ...base, kind, data: { title: 'New cyber news', summary: 'News summary', cover_image: null, publish_date: null, content_markdown: 'Write the advisory or report here',
      category: 'Vulnerability Advisory', tags: [], author: 'Threat Intelligence Lab', is_featured: false, seo_title: '', seo_description: '', file_url: '', video_url: '' } };
    case 'handbooks': return { ...base, kind, data: { title: 'New handbook', summary: 'Engineering handbook summary', cover_image: null, publish_date: null, content_markdown: 'Write handbook content here',
      category: 'Hardening Guide', tags: [], author: 'Cyenetic Research & Advisory', is_featured: false, seo_title: '', seo_description: '', file_url: '', video_url: '' } };
    case 'whitepapers': return { ...base, kind, data: { title: 'New whitepaper', summary: 'Technical research summary', cover_image: null, publish_date: null, content_markdown: 'Write whitepaper content here',
      category: 'Zero Trust Research', tags: [], author: 'Principal Security Architect', is_featured: false, seo_title: '', seo_description: '', file_url: '', video_url: '' } };
    case 'webinars': return { ...base, kind, data: { title: 'New webinar', summary: 'Recorded threat briefing overview', cover_image: null, publish_date: null, content_markdown: 'Webinar overview & notes',
      category: 'Threat Briefing', tags: [], author: 'Red Team Operations', is_featured: false, seo_title: '', seo_description: '', file_url: '', video_url: '', event_time: '', platform: '', live_streaming: '' } };
    case 'methodology': return { ...base, kind, data: { title: 'New methodology PDF standard', summary: 'Core technical or operational methodology document served as PDF.', cover_image: null, publish_date: null, content_markdown: 'Overview of the methodology standard or lifecycle protocol.',
      category: 'Architecture Standard', tags: [], author: 'Cyenetic Offensive Architecture Team', is_featured: false, seo_title: '', seo_description: '', file_url: '', video_url: '' } };
    case 'partnerships': return { ...base, kind, data: { title: 'New partnership domain', tag: 'Strategic Alliance', summary: 'Describe this partnership ecosystem.', sort_order: 0 } };
    case 'careers': return { ...base, kind, data: { title: 'New open role', employment_type: 'Full-Time', location: 'Remote', summary: 'Describe the role responsibilities.', requirements: 'Required skills and certifications.', sort_order: 0 } };
    case 'testimonials': return { ...base, kind, data: { title: 'Client Executive', role: 'Security Leadership', company: '', quote: 'Add client testimonial quote.', photo: null, services: [], industries: [], sort_order: 0 } };
    case 'industries': return { ...base, kind, data: { title: 'New Industry', headline: 'Manual penetration testing tailored for this sector.', summary: 'Describe the threat landscape and security assessment focus for this industry.', focus_areas: [], compliance: [], sort_order: 0 } };
    case 'cves': return { ...base, kind, slug: 'cve-2026-0001', data: { cve_id: 'CVE-2026-0001', title: 'New CVE advisory', severity: 'High', cvss_score: '8.0', affected_system: 'Target system / version', nvd_url: 'https://nvd.nist.gov/vuln/detail/CVE-2026-0001', cve_org_url: 'https://www.cve.org/CVERecord?id=CVE-2026-0001', sort_order: 0 } };
    case 'compliance': return { ...base, kind, data: { title: 'New Compliance Pentesting', framework_label: 'Framework', hero_title: 'Framework Penetration Testing', hero_subtitle: 'Manual penetration testing tailored for audit readiness.', why_paragraphs: ['Explain why manual pentesting is required.'], who_needs_paragraph: 'Describe who needs this assessment.', scope_paragraph: 'Describe the typical scope.', what_we_test: [], what_we_dont: [], mapping_rows: [], faqs: [], sort_order: 0 } };
    case 'strategic-readiness': return { ...base, kind, data: { title: 'New Readiness Milestone', hero_title: 'Milestone Penetration Testing', hero_subtitle: 'Validate security controls before high-stakes events.', cost_title: 'The cost of skipping pre-event testing', cost_intro: 'Explain the risk of skipping testing.', skipping_costs: [], other_side_intro: 'What stakeholders ask for.', other_side_questions: [], when_items: [], what_we_test: [], faqs: [], sort_order: 0 } };
    case 'about-us': return { ...base, kind, slug: 'company-profile', data: { title: 'Cyenetic Company Profile', company_profile_url: 'https://pdfobject.com/pdf/sample.pdf' } };
    case 'partnership-pages': return { ...base, kind, slug: 'partnership', data: { title: 'Partnership Page', content_json: JSON.stringify(partnershipPageTemplate, null, 2) } };
    case 'site-copy': return { ...base, kind, slug: 'site', data: { title: 'Site Copy', content_json: JSON.stringify(siteCopyTemplate, null, 2) } };
  }
}

/** Display copy for each CMS collection. */
export const contentMeta: Record<ContentKind, { title: string; singular: string; description: string }> = {
  posts: { title: 'Blogs', singular: 'post', description: 'Articles, writeups and advisories. At most two published posts can be featured.' },
  'case-studies': { title: 'Case studies', singular: 'case study', description: 'Client stories: company profile, requirements, engagement, person quotes and review links.' },
  reports: { title: 'Reports & Insights', singular: 'report or insight', description: 'Sample audit reports, anonymized client deliverables, and company security insights.' },
  team: { title: 'Team', singular: 'team member', description: 'Profiles shown on the public site, in the order listed here.' },
  services: { title: 'Service domains', singular: 'domain', description: 'Editable service catalog. Domains and sub-domains are records, so no fixed count and no deploy is needed.' },
  'cyber-news': { title: 'Cyber News', singular: 'news article', description: 'Vulnerability advisories, breach reports and zero-day alerts.' },
  handbooks: { title: 'Handbooks', singular: 'handbook', description: 'Actionable hardening guides, engineering checklists and playbooks.' },
  whitepapers: { title: 'Whitepapers', singular: 'whitepaper', description: 'Authoritative research papers on zero-trust and attack heuristics.' },
  methodology: { title: 'Methodology', singular: 'methodology', description: 'Downloadable methodology standards, Tri-Team architecture docs, and VAPT lifecycle protocols on /methodology.' },
  webinars: { title: 'Webinars', singular: 'webinar', description: 'Recorded technical threat briefings and live exploit demonstrations.' },
  partnerships: { title: 'Partnerships', singular: 'partnership domain', description: 'Partnership domains and strategic alliance pillars shown on the public Partnership page.' },
  careers: { title: 'Careers', singular: 'open position', description: 'Open roles and requisitions listed on the public Careers page.' },
  testimonials: { title: 'Testimonials', singular: 'testimonial', description: 'Client quotes and security leadership endorsements shown on /testimonials.' },
  industries: { title: 'Industries & Sectors', singular: 'industry', description: 'Industries We Serve in the public navbar, /industries directory, and Case Study sector dropdown.' },
  cves: { title: 'R&D / CVEs', singular: 'CVE advisory', description: 'Coordinated CVE advisories displayed on the public /rnd page.' },
  compliance: { title: 'Compliance', singular: 'compliance page', description: 'Solutions → Compliance & Audit Readiness pages (/compliance/[slug]).' },
  'strategic-readiness': { title: 'Strategic Readiness', singular: 'readiness page', description: 'Solutions → Strategic & Release Readiness pages (/strategic-release-readiness/[slug]).' },
  'about-us': { title: 'About Us', singular: 'company profile', description: 'Manage the downloadable Company Profile PDF displayed in the /about hero illustration.' },
  'partnership-pages': { title: 'Partnership Page', singular: 'page document', description: 'Edit the /partnership page copy, profiles, models, delivery standards, safeguards, onboarding steps and FAQ as validated JSON.' },
  'site-copy': { title: 'Site Copy', singular: 'copy bundle', description: 'Manage all page and shared-component text in a validated JSON copy bundle. Use slug “site”; missing strings continue to use template defaults.' },
};
