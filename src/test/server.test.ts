import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { server, takeUnhandledRequests } from './server';

const url = 'https://api.test/ping';

describe('fake API', () => {
  it('answers a request that the test has faked', async () => {
    server.use(http.get(url, () => HttpResponse.json({ ok: true })));

    const response = await fetch(url);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
  });

  it('blocks and records a request that nobody faked', async () => {
    await expect(fetch(url)).rejects.toThrow(TypeError);

    // Taking the record here keeps the check in `setup.ts` from failing this test.
    expect(takeUnhandledRequests()).toEqual([`GET ${url}`]);
  });

  it('forgets a fake when the handlers are reset', () => {
    server.use(http.get(url, () => HttpResponse.json({ ok: true })));
    expect(server.listHandlers()).toHaveLength(1);

    server.resetHandlers();

    expect(server.listHandlers()).toEqual([]);
  });
});
