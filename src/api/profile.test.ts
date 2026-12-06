import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { PROFILE_ENDPOINT as ENDPOINT } from '../test/fakeApi';
import { server } from '../test/server';
import { submitProfile } from './profile';
import { ApiError } from './request';

const profile = {
  firstName: 'Ada',
  lastName: 'Lovelace',
  corporationNumber: '123456789',
  phone: '+13062776103',
};

describe('submitProfile', () => {
  it('sends the profile as JSON and succeeds on 200 with plain text OK', async () => {
    let received: unknown;
    server.use(
      http.post(ENDPOINT, async ({ request }) => {
        received = await request.json();
        return new HttpResponse('OK', { headers: { 'Content-Type': 'text/plain' } });
      }),
    );
    await expect(submitProfile(profile)).resolves.toEqual({ ok: true });
    expect(received).toEqual(profile);
  });

  it("returns the server's message on 400", async () => {
    server.use(
      http.post(ENDPOINT, () =>
        HttpResponse.json({ message: 'Invalid phone number' }, { status: 400 }),
      ),
    );

    await expect(submitProfile(profile)).resolves.toEqual({
      ok: false,
      message: 'Invalid phone number',
    });
  });

  it.each([
    ['a 400 without a message', () => HttpResponse.json({}, { status: 400 })],
    ['a 400 with an empty message', () => HttpResponse.json({ message: '' }, { status: 400 })],
    ['a 400 with a body that is not JSON', () => new HttpResponse('Bad Request', { status: 400 })],
    ['a status other than 200 or 400', () => new HttpResponse('Server error', { status: 500 })],
  ])('throws an ApiError for %s', async (_case, answer) => {
    server.use(http.post(ENDPOINT, answer));

    await expect(submitProfile(profile)).rejects.toThrow(ApiError);
  });
});
