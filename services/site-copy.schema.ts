import { z } from 'zod';

function safeDestination(value: string) {
  if (/\s/.test(value) || [...value].some((character) => character.charCodeAt(0) < 32)) return false;
  if (value.startsWith('/') && !value.startsWith('//')) return true;
  if (value.startsWith('#')) return true;
  if (value.startsWith('mailto:')) return /^mailto:[^<>]+$/.test(value);
  try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password; } catch { return false; }
}

/** Mirrors the backend grouped site copy JSON validation. */
export const siteCopyJson = z.string().max(1000000).superRefine((value, ctx) => {
  let parsed: unknown;
  try { parsed = JSON.parse(value); }
  catch { ctx.addIssue({ code: 'custom', message: 'Enter valid JSON.' }); return; }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    ctx.addIssue({ code: 'custom', message: 'Copy JSON must be grouped by page or component.' }); return;
  }
  for (const [group, fields] of Object.entries(parsed)) {
    if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(group) || typeof fields !== 'object' || fields === null || Array.isArray(fields)) {
      ctx.addIssue({ code: 'custom', path: [group], message: 'Each group must be an object of text values.' }); continue;
    }
    for (const [key, field] of Object.entries(fields)) {
      if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(key) || typeof field !== 'string' || field.trim().length === 0 || field.length > 10000) {
        ctx.addIssue({ code: 'custom', path: [group, key], message: 'Copy fields must be non-empty text up to 10000 characters.' });
      } else if (/(?:href|url)$/i.test(key) && !safeDestination(field)) {
        ctx.addIssue({ code: 'custom', path: [group, key], message: 'Use a safe https, mailto, in-page or local path.' });
      }
    }
  }
});
