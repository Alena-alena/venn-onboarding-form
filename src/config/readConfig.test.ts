import { describe, expect, it } from 'vitest';

import { config } from './config';
import { readConfig } from './readConfig';

describe('readConfig', () => {
  it('reads the API address', () => {
    expect(readConfig({ VITE_API_BASE_URL: 'https://api.example.com' })).toEqual({
      apiBaseUrl: 'https://api.example.com',
    });
  });

  it.each([
    ['https://api.example.com/', 'https://api.example.com'],
    ['https://api.example.com/v1/', 'https://api.example.com/v1'],
  ])('drops the trailing slash of %s so paths join cleanly', (address, expected) => {
    expect(readConfig({ VITE_API_BASE_URL: address }).apiBaseUrl).toBe(expected);
  });

  it.each([
    ['missing', {}],
    ['empty', { VITE_API_BASE_URL: '' }],
    ['not an address', { VITE_API_BASE_URL: 'api.example.com' }],
    ['not http or https', { VITE_API_BASE_URL: 'ftp://api.example.com' }],
    ['holding a query', { VITE_API_BASE_URL: 'https://api.example.com/?key=1' }],
    ['holding a fragment', { VITE_API_BASE_URL: 'https://api.example.com/#top' }],
  ])('throws a message that says how to fix it when the address is %s', (_case, env) => {
    expect(() => readConfig(env)).toThrow(/Set VITE_API_BASE_URL in \.env/);
  });
});

describe('config in tests', () => {
  it('points at a fake address, never the real API', () => {
    expect(config.apiBaseUrl).toBe('https://api.test');
  });
});
