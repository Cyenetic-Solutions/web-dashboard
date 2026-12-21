import { z } from 'zod';
import { dataOf, request } from './http';

export const pgpKeyRecordSchema = z.object({
  publicKey: z.string(),
  fingerprint: z.string(),
  userId: z.string(),
  createdAt: z.string(),
});
export type PgpKeyRecord = z.infer<typeof pgpKeyRecordSchema>;

export const generatedPgpKeyPairSchema = pgpKeyRecordSchema.extend({
  privateKey: z.string(),
});
export type GeneratedPgpKeyPair = z.infer<typeof generatedPgpKeyPairSchema>;

export async function getPgpKey(token: string, signal?: AbortSignal) {
  return dataOf(pgpKeyRecordSchema.nullable()).parse(await request('/api/v1/admin/pgp', { token, signal })).data;
}

export async function generatePgpKeyPair(input: { name?: string; email?: string }, token: string) {
  return dataOf(generatedPgpKeyPairSchema).parse(
    await request('/api/v1/admin/pgp/generate', { token, method: 'POST', body: input }),
  ).data;
}

export async function deletePgpKey(token: string) {
  return dataOf(z.object({ deleted: z.boolean() })).parse(
    await request('/api/v1/admin/pgp', { token, method: 'DELETE' }),
  ).data;
}
