import { describe, expect, it } from 'vitest';

import { formatPhone, toPhoneDigits, withCountryCode } from './phone';

describe('withCountryCode', () => {
  it('puts +1 in front of the digits', () => {
    expect(withCountryCode('3062776103')).toBe('+13062776103');
  });
});

describe('toPhoneDigits', () => {
  it.each([
    ['(306) 277-6103', '3062776103'],
    ['+1 (306) 277-6103', '3062776103'],
    ['1 306 277 6103', '3062776103'],
    ['16555512', '16555512'],
    ['0306', '0306'],
    ['306a-277', '306277'],
    ['30627761039999', '3062776103'],
    ['', ''],
  ])('turns %j into %j', (text, digits) => {
    expect(toPhoneDigits(text)).toBe(digits);
  });
});

describe('formatPhone', () => {
  it.each([
    ['', ''],
    ['3', '(3)'],
    ['306', '(306)'],
    ['3062', '(306) 2'],
    ['306277', '(306) 277'],
    ['3062776', '(306) 277-6'],
    ['3062776103', '(306) 277-6103'],
  ])('shows %j as %j', (digits, text) => {
    expect(formatPhone(digits)).toBe(text);
  });
});
