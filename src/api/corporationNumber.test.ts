import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { CHECK_ENDPOINT as ENDPOINT, invalid } from '../test/fakeApi';
import { server } from '../test/server';
import { checkCorporationNumber } from './corporationNumber';
import { ApiError } from './request';

describe('checkCorporationNumber', () => {
  it('returns true for a valid number', async () => {
    server.use(
      http.get(ENDPOINT, ({ params }) =>
        HttpResponse.json({ corporationNumber: params.number, valid: true }),
      ),
    );

    await expect(checkCorporationNumber('123456789')).resolves.toBe(true);
  });

  it('returns false for an invalid number, which the API answers with 404', async () => {
    server.use(http.get(ENDPOINT, invalid));

    await expect(checkCorporationNumber('000000000')).resolves.toBe(false);
  });

  it('encodes the number in the address', async () => {
    let received: string | undefined;
    server.use(
      http.get(ENDPOINT, ({ request }) => {
        received = new URL(request.url).pathname;
        return HttpResponse.json({ valid: false }, { status: 404 });
      }),
    );

    await checkCorporationNumber('12/34?5');

    expect(received).toBe('/corporation-number/12%2F34%3F5');
  });

  it.each([
    ['an answer of the wrong shape', () => HttpResponse.json({ ok: true })],
    ['a status other than 200 or 404', () => HttpResponse.json({ valid: false }, { status: 500 })],
    ['a 404 with a body that is not JSON', () => new HttpResponse('Not Found', { status: 404 })],
  ])('throws an ApiError for %s', async (_case, answer) => {
    server.use(http.get(ENDPOINT, answer));

    await expect(checkCorporationNumber('123456789')).rejects.toThrow(ApiError);
  });
});
