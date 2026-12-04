import { delay, http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { server } from '../test/server';
import { ApiError, parseJson, request } from './request';

const API = 'https://api.test';

const neverAnswer = () =>
  server.use(
    http.get(`${API}/thing`, async () => {
      await delay('infinite');
      return HttpResponse.json({});
    }),
  );

describe('request', () => {
  it('calls the configured address and returns status and body whatever the status', async () => {
    server.use(
      http.get(`${API}/thing`, () => HttpResponse.json({ valid: false }, { status: 404 })),
    );

    await expect(request('/thing')).resolves.toEqual({ status: 404, text: '{"valid":false}' });
  });

  it('sends a POST body as JSON', async () => {
    let received: unknown;
    let contentType: string | null = null;
    server.use(
      http.post(`${API}/thing`, async ({ request: req }) => {
        contentType = req.headers.get('Content-Type');
        received = await req.json();
        return new HttpResponse(null, { status: 204 });
      }),
    );

    await request('/thing', { method: 'POST', body: { name: 'Ada' } });

    expect(contentType).toBe('application/json');
    expect(received).toEqual({ name: 'Ada' });
  });

  it('sends a POST without a body', async () => {
    let contentType: string | null = 'unset';
    let text: string | null = null;
    server.use(
      http.post(`${API}/thing`, async ({ request: req }) => {
        contentType = req.headers.get('Content-Type');
        text = await req.text();
        return new HttpResponse(null, { status: 204 });
      }),
    );

    await request('/thing', { method: 'POST' });

    expect(contentType).toBeNull();
    expect(text).toBe('');
  });

  it.each([
    ['without', undefined],
    ['with', new AbortController().signal],
  ])('turns a failed connection into an ApiError %s a caller signal', async (_c, signal) => {
    server.use(http.get(`${API}/thing`, () => HttpResponse.error()));

    await expect(request('/thing', { signal })).rejects.toMatchObject({
      name: 'ApiError',
      message: 'The request failed',
    });
  });

  it.each([
    ['without', undefined],
    ['with', new AbortController().signal],
  ])('gives up after the timeout with an ApiError %s a caller signal', async (_c, signal) => {
    neverAnswer();

    const pending = request('/thing', { signal, timeoutMs: 20 });

    await expect(pending).rejects.toThrow(ApiError);
    await expect(pending).rejects.toHaveProperty('cause.name', 'TimeoutError');
  });

  it('turns an answer that breaks off into an ApiError', async () => {
    server.use(
      http.get(
        `${API}/thing`,
        () =>
          new HttpResponse(
            new ReadableStream({
              start(controller) {
                controller.error(new Error('connection dropped'));
              },
            }),
          ),
      ),
    );

    await expect(request('/thing')).rejects.toMatchObject({
      name: 'ApiError',
      message: 'The request failed',
    });
  });

  it('rejects with the abort reason, not an ApiError, when the caller cancels', async () => {
    neverAnswer();
    const controller = new AbortController();

    const pending = request('/thing', { signal: controller.signal });
    controller.abort('stale');

    await expect(pending).rejects.toBe('stale');
  });

  it('rejects with the abort reason when the signal was cancelled before the call', async () => {
    const controller = new AbortController();
    controller.abort('stale');

    await expect(request('/thing', { signal: controller.signal })).rejects.toBe('stale');
  });
});

describe('parseJson', () => {
  const schema = z.object({ id: z.number() });

  it('returns a body of the right shape', () => {
    expect(parseJson('{"id":1}', schema)).toEqual({ id: 1 });
  });

  it('rejects a body of the wrong shape', () => {
    expect(() => parseJson('{"id":"1"}', schema)).toThrow(
      expect.objectContaining({ name: 'ApiError', message: 'Unexpected answer from the server' }),
    );
  });

  it('rejects a body that is not JSON', () => {
    expect(() => parseJson('OK', schema)).toThrow(
      expect.objectContaining({ name: 'ApiError', message: 'Unexpected answer from the server' }),
    );
  });
});
