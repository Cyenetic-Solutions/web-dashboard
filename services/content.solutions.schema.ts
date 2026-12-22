import { z } from 'zod';

const text = z.string().trim().min(1).max(10000);
const short = (max: number) => z.string().trim().min(1, 'Required').max(max);
const https = z.url().startsWith('https://', 'Use an https:// URL');
const list = <T extends z.ZodType>(item: T, max: number) => z.array(item).max(max).default([]);

export const industryDoc = z.object({
  title: short(120),
  headline: short(300),
  summary: short(1000),
  focus_areas: list(short(160), 15),
  compliance: list(short(80), 15),
  sort_order: z.number().int().nonnegative().default(0),
}).strict();

export const cveDoc = z.object({
  cve_id: short(40),
  title: short(300),
  severity: z.enum(['Critical', 'High', 'Medium', 'Low']),
  cvss_score: short(20),
  affected_system: short(200),
  disclosure_date: z.iso.date().optional(),
  nvd_url: https,
  cve_org_url: https,
  sort_order: z.number().int().nonnegative().default(0),
}).strict();

export const complianceDoc = z.object({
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

export const strategicDoc = z.object({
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
