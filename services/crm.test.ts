import { afterEach, describe, expect, it, vi } from 'vitest';
import { addSubscriber, deleteSubscriber, getNewsletterSettings, listSubscribers, saveNewsletterSettings, setSubscriberStatus } from './crm';

afterEach(() => { vi.unstubAllGlobals(); });

function stubFetch(status: number, body: unknown) {
  const fn = vi.fn<typeof fetch>(async () => new Response(status === 204 ? null : JSON.stringify(body), { status }));
  vi.stubGlobal('fetch', fn);
  return fn;
}

const liveRow = {
  id: 'sub-1',
  email: 'reader@example.com',
  fullName: null,
  status: 'confirmed',
  segment: 'general',
  source: 'public',
  tags: ['research'],
  createdAt: '2026-12-01T10:00:00.000Z',
  confirmedAt: '2026-12-01T10:05:00.000Z',
  unsubscribedAt: null,
};

describe('newsletter CRM service', () => {
  it('parses live backend subscriber rows (lowercase status + createdAt) and sends lowercase status filter', async () => {
    const fetchMock = stubFetch(200, { data: [liveRow], meta: { page: 1, pageSize: 100, total: 1, totalPages: 1 } });
    const rows = await listSubscribers('tok', new AbortController().signal, { status: 'CONFIRMED', q: 'reader' });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('/api/v1/admin/newsletter?status=confirmed&q=reader&pageSize=100');
    expect(rows).toEqual([{
      id: 'sub-1',
      email: 'reader@example.com',
      fullName: null,
      status: 'CONFIRMED',
      source: 'public',
      tags: ['research'],
      subscribedAt: '2026-12-01T10:00:00.000Z',
      confirmedAt: '2026-12-01T10:05:00.000Z',
    }]);
  });

  it('returns empty array when live backend rejects BOUNCED filter with 400', async () => {
    stubFetch(400, { error: 'Invalid request' });
    const rows = await listSubscribers('tok', new AbortController().signal, { status: 'BOUNCED' });
    expect(rows).toEqual([]);
  });

  it('accepts bare subscriber response from POST and PATCH and sends lowercase status on PATCH', async () => {
    stubFetch(201, { ...liveRow, source: 'manual' });
    const created = await addSubscriber({ email: 'reader@example.com', tags: ['research'] }, 'tok');
    expect(created.status).toBe('CONFIRMED');
    expect(created.subscribedAt).toBe('2026-12-01T10:00:00.000Z');

    const patchFetch = stubFetch(200, { ...liveRow, status: 'unsubscribed' });
    const updated = await setSubscriberStatus('sub-1', 'UNSUBSCRIBED', 'tok');
    expect(JSON.parse(String((patchFetch.mock.calls[0]?.[1] as RequestInit).body))).toEqual({ status: 'unsubscribed' });
    expect(updated.status).toBe('UNSUBSCRIBED');
  });

  it('sends DELETE for deleteSubscriber', async () => {
    const deleteFetch = stubFetch(204, null);
    await deleteSubscriber('sub-1', 'tok');
    expect(String(deleteFetch.mock.calls[0]?.[0])).toContain('/api/v1/admin/newsletter/sub-1');
    expect((deleteFetch.mock.calls[0]?.[1] as RequestInit).method).toBe('DELETE');
  });

  it('loads and saves newsletter publish notification settings', async () => {
    const getFetch = stubFetch(200, { data: { publishNotifyKinds: ['posts', 'cyber-news'] } });
    expect(await getNewsletterSettings('tok', new AbortController().signal)).toEqual(['posts', 'cyber-news']);
    expect(String(getFetch.mock.calls[0]?.[0])).toContain('/api/v1/admin/newsletter/settings');

    const putFetch = stubFetch(200, { data: { publishNotifyKinds: ['case-studies', 'webinars'] } });
    expect(await saveNewsletterSettings(['case-studies', 'webinars'], 'tok')).toEqual(['case-studies', 'webinars']);
    expect((putFetch.mock.calls[0]?.[1] as RequestInit).method).toBe('PUT');
    expect(JSON.parse(String((putFetch.mock.calls[0]?.[1] as RequestInit).body))).toEqual({
      publishNotifyKinds: ['case-studies', 'webinars'],
    });
  });
});
