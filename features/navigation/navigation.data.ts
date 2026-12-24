import type { Permission } from '@/services/permissions';

/** One navigable workspace page. */
export interface NavItem { href: string; title: string; permission: Permission; keywords?: string }
/** Sidebar groups: Overview stays direct; category groups render as collapsible dropdowns. */
export interface NavGroup { group: string; collapsible?: boolean; items: NavItem[] }

export const navigation: NavGroup[] = [
  { group: 'Overview', collapsible: false, items: [
    { href: '/', title: 'Dashboard', permission: 'dashboard:view', keywords: 'kpi home' },
  ] },
  { group: 'Resources', collapsible: true, items: [
    { href: '/content/posts', title: 'Blogs', permission: 'content:read', keywords: 'blog posts articles advisories' },
    { href: '/content/case-studies', title: 'Case studies', permission: 'content:read' },
    { href: '/content/media', title: 'Media Library', permission: 'content:read', keywords: 'uploads images blocked domains' },
    { href: '/content/cyber-news', title: 'Cyber news', permission: 'content:read', keywords: 'cybersecurity news cve advisories' },
    { href: '/content/reports', title: 'Reports & insights', permission: 'content:read', keywords: 'reports insights sample pentest deliverables pdf' },
    { href: '/content/handbooks', title: 'Handbooks', permission: 'content:read', keywords: 'hardening guides checklists handbooks' },
    { href: '/content/whitepapers', title: 'Whitepapers', permission: 'content:read', keywords: 'research whitepapers zero trust' },
    { href: '/content/methodology', title: 'Methodology', permission: 'content:read', keywords: 'framework ptes owasp nist' },
    { href: '/content/webinars', title: 'Webinars', permission: 'content:read', keywords: 'recordings threat briefings tech talks' },
  ] },
  { group: 'About', collapsible: true, items: [
    { href: '/content/about-us', title: 'About Us', permission: 'content:read', keywords: 'about us company profile pdf' },
    { href: '/content/partnerships', title: 'Partnerships', permission: 'content:read', keywords: 'alliances partners ecosystems' },
    { href: '/content/careers', title: 'Careers', permission: 'content:read', keywords: 'jobs hiring roles positions' },
    { href: '/content/testimonials', title: 'Testimonials', permission: 'content:read', keywords: 'reviews quotes clients' },
    { href: '/content/cves', title: 'R&D', permission: 'content:read', keywords: 'rnd cve advisories vulnerabilities' },
    { href: '/content/team', title: 'Team', permission: 'content:read', keywords: 'people profiles' },
  ] },
  { group: 'Solutions', collapsible: true, items: [
    { href: '/content/industries', title: 'Industries', permission: 'content:read', keywords: 'industries sectors verticals' },
    { href: '/content/compliance', title: 'Compliance', permission: 'content:read', keywords: 'solutions pci iso soc2 gdpr hipaa nis2' },
    { href: '/content/strategic-readiness', title: 'Strategic readiness', permission: 'content:read', keywords: 'solutions pre-launch fundraising m&a insurance incident' },
  ] },
  { group: 'Service Domains', collapsible: true, items: [
    { href: '/content/services', title: 'Service domains', permission: 'content:read', keywords: 'catalog subdomains domains' },
  ] },
  { group: 'Growth & CRM', collapsible: true, items: [
    { href: '/crm/inquiries', title: 'Inquiries', permission: 'crm:read', keywords: 'responses leads' },
    { href: '/crm/report-downloads', title: 'Resource Downloads', permission: 'crm:read', keywords: 'lead analytics report downloads' },
    { href: '/crm/newsletter', title: 'Newsletter', permission: 'crm:read', keywords: 'subscribers' },
  ] },
  { group: 'Governance', collapsible: true, items: [
    { href: '/governance/users', title: 'Users & roles', permission: 'users:manage', keywords: 'rbac invite' },
    { href: '/governance/audit-log', title: 'Audit log', permission: 'audit:read', keywords: 'trail integrity' },
    { href: '/governance/pgp', title: 'PGP keypair', permission: 'users:manage', keywords: 'pgp keypair encryption public key' },
  ] },
];
/** Routes rendered without the authenticated shell. */
export const publicRoutes = ['/login', '/forgot-password', '/reset-password', '/invite'];
/** True when a nav item is the active section for a path. */
export function isActive(href: string, path: string) { return href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`); }
