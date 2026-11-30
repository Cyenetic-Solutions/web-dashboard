import { z } from 'zod';
import { storedContent, type ContentInput } from './content.schema';
import { request, ApiError } from './http';

export { ApiError } from './http';
/** Staff roles accepted by the dashboard; Client Viewer belongs to the separate portal. */
export const staffRoles = ['Super Admin', 'Security Auditor', 'Content Editor'] as const;
export const sessionSchema = z.object({ sub: z.string(), role: z.enum(staffRoles), amr: z.array(z.string()),
  email: z.string().optional(), name: z.string().optional() });
export type Session = z.infer<typeof sessionSchema>;
export type StaffRole = Session['role'];
/** Maps API role names to dashboard roles. The live API sends display names ("Super Admin"); the local dev API sends enum names. Client Viewer is not a staff session. */
const staffRoleByApiRole: Record<string, StaffRole> = {
  SUPER_ADMIN: 'Super Admin', SECURITY_AUDITOR: 'Security Auditor', CONTENT_EDITOR: 'Content Editor',
  'Super Admin': 'Super Admin', 'Security Auditor': 'Security Auditor', 'Content Editor': 'Content Editor',
};
const apiMeSchema = z.object({ data: z.object({ id: z.string(), role: z.string(),
  email: z.string().optional(), fullName: z.string().optional() }).loose() });
const recordSchema = z.object({ updatedAt: z.string() }).loose().transform(({ updatedAt, ...input }) => ({ ...storedContent.parse(input), updatedAt }));
export type ContentRecord = z.infer<typeof recordSchema>;

/** Verifies a token with the backend before giving the UI any staff privileges. */
export async function authenticate(token: string): Promise<Session> {
  const { data } = apiMeSchema.parse(await request('/api/v1/auth/me', { token }));
  const role = staffRoleByApiRole[data.role];
  if (!role) throw new ApiError(403, 'This account does not have staff dashboard access.', 'FORBIDDEN');
  return { sub: data.id, role, amr: ['pwd', 'email'], email: data.email, name: data.fullName };
}
/** Loads private CMS records, honoring cancellation on navigation/session changes. */
export async function listContent(kind: string, token: string, signal?: AbortSignal) {
  return z.array(recordSchema).parse(await request(`/api/v1/admin/content/${encodeURIComponent(kind)}`, { token, signal }));
}
/** Saves a versioned document; backend owns role checks and publishing constraints. */
export async function saveContent(input: ContentInput, token: string) {
  return recordSchema.parse(await request(`/api/v1/admin/content/${input.kind}/${input.slug}`, { token, method: 'PUT', body: input }));
}
/** Permanently deletes a CMS document; requires Super Admin. */
export async function deleteContent(kind: string, slug: string, token: string) {
  return request(`/api/v1/admin/content/${encodeURIComponent(kind)}/${encodeURIComponent(slug)}`, { token, method: 'DELETE' });
}
/** Audit entries contain immutable CMS snapshots; only Super Admin can read them. */
export async function listAudit(token: string, signal?: AbortSignal) {
  const schema = z.object({ id: z.string(), actor: z.string(), action: z.string(), createdAt: z.string(), record: recordSchema });
  return z.array(schema).parse(await request('/api/v1/admin/audit', { token, signal }));
}
