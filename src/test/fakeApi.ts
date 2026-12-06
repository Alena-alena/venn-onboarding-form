import { http, HttpResponse } from 'msw';

import { texts } from '../constants/texts';
import { CANADA_COUNTRY_CODE } from '../utils/phone';
import { server } from './server';

export const API = 'https://api.test';
export const CHECK_ENDPOINT = `${API}/corporation-number/:number`;
export const PROFILE_ENDPOINT = `${API}/profile-details`;

// The phone field is named with the +1 in front of it, as a screen reader reads it.
export const phoneName = `${texts.phone.label} ${CANADA_COUNTRY_CODE}`;

type Answer = () => Response | Promise<Response>;

export const valid = () => HttpResponse.json({ valid: true });
export const invalid = () =>
  HttpResponse.json({ valid: false, message: 'Invalid corporation number' }, { status: 404 });
export const unreachable = () => HttpResponse.error();
export const accepted = () => new HttpResponse('OK');

// Fakes the check endpoint and records each number it is asked about.
export function fakeCheck(answer: Answer) {
  const calls: string[] = [];
  server.use(
    http.get(CHECK_ENDPOINT, ({ params }) => {
      calls.push(String(params.number));
      return answer();
    }),
  );
  return calls;
}

// Fakes the profile endpoint and records each body it receives.
export function fakeSubmit(answer: Answer) {
  const bodies: unknown[] = [];
  server.use(
    http.post(PROFILE_ENDPOINT, async ({ request }) => {
      bodies.push(await request.json());
      return answer();
    }),
  );
  return bodies;
}
