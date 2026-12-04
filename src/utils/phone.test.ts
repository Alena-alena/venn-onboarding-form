import { describe, expect, it } from 'vitest';

import { withCountryCode } from './phone';

describe('withCountryCode', () => {
  it('puts +1 in front of the digits', () => {
    expect(withCountryCode('3062776103')).toBe('+13062776103');
  });
});
