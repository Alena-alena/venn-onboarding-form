import { describe, expect, it } from 'vitest';

import { takeUnhandledRequests } from './server';

const url = 'https://api.test/ping';

describe('fake API', () => {
  it('blocks and records a request that nobody faked', async () => {
    await expect(fetch(url)).rejects.toThrow(TypeError);

    // Taking the record here keeps the check in `setup.ts` from failing this test.
    expect(takeUnhandledRequests()).toEqual([`GET ${url}`]);
  });
});
