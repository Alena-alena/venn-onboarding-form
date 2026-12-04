import { describe, expect, it } from 'vitest';

import { config } from './config';
import { readConfig } from './readConfig';

describe('readConfig', () => {
  it('reads the API address', () => {
    expect(readConfig({ VITE_API_BASE_URL: 'https://api.example.com' })).toEqual({
      apiBaseUrl: 'https://api.example.com',
    });
  });

  it('drops a trailing slash, so paths join cleanly', () => {
    expect(readConfig({ VITE_API_BASE_URL: 'https://api.example.com/' }).apiBaseUrl).toBe(
      'https://api.example.com',
    );
  });

  it.each([
    ['missing', {}],
    ['empty', { VITE_API_BASE_URL: '' }],
    ['not an address', { VITE_API_BASE_URL: 'api.example.com' }],
    ['not http or https', { VITE_API_BASE_URL: 'ftp://api.example.com' }],
  ])('throws when the address is %s', (_case, env) => {
    expect(() => readConfig(env)).toThrow('VITE_API_BASE_URL is missing or invalid');
  });
});

describe('config in tests', () => {
  it('points at a fake address, never the real API', () => {
    expect(config.apiBaseUrl).toBe('https://api.test');
  });
});
