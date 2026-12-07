import { z } from 'zod';

const text = z.string().trim().min(1).max(10000);
const textItem = z.object({ title: text, description: text });
function safeDestination(value: string) {
  if (/\s/.test(value) || [...value].some((character) => character.charCodeAt(0) < 32)) return false;
  if (value.startsWith('/') && !value.startsWith('//')) return true;
  if (value.startsWith('#')) return true;
  if (value.startsWith('mailto:')) return /^mailto:[^<>]+$/.test(value);
  try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password; } catch { return false; }
}
const partnershipPageData = z.object({
  seoTitle: z.string().trim().min(1).max(70).optional(),
  seoDescription: z.string().trim().min(1).max(160).optional(),
  copy: z.record(z.string().regex(/^[a-zA-Z][a-zA-Z0-9]*$/), text).superRefine((copy, ctx) => {
    for (const [key, value] of Object.entries(copy)) if (/(?:href|url)$/i.test(key) && !safeDestination(value)) {
      ctx.addIssue({ code: 'custom', path: [key], message: 'Use a safe https, mailto, in-page or local path.' });
    }
  }),
  profiles: z.array(z.object({ slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), title: text, targetPartners: text, partnerValue: text })).max(30),
  models: z.array(z.object({ dimension: text, referral: text, reseller: text })).max(30),
  deliveryStandards: z.array(z.object({ code: text, title: text, description: text })).max(30),
  safeguards: z.array(textItem).max(30),
  onboardingSteps: z.array(z.object({ number: text, title: text, description: text })).max(20),
  faqs: z.array(z.object({ question: text, answer: text })).max(30),
  // Legacy records may still contain these unused options; new templates omit them.
  applicationOptions: z.object({
    categories: z.array(z.object({ value: text, label: text })).max(30),
    models: z.array(text).max(10),
    opportunities: z.array(text).max(20),
  }).optional(),
}).strict();

/** Checks the typed JSON document using the same limits as the backend contract. */
export const partnershipPageJson = z.string().max(200000).superRefine((value, ctx) => {
  let parsed: unknown;
  try { parsed = JSON.parse(value); }
  catch { ctx.addIssue({ code: 'custom', message: 'Enter valid JSON.' }); return; }
  const result = partnershipPageData.safeParse(parsed);
  if (!result.success) for (const issue of result.error.issues) {
    ctx.addIssue({ code: 'custom', path: issue.path, message: issue.message });
  }
});
