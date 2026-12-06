import { describe, expect, it } from 'vitest';

import { formatPhone, toPhoneDigits } from './phone';

describe('toPhoneDigits', () => {
  it.each([
    ['(306) 277-6103', '3062776103'],
    ['+1 (306) 277-6103', '3062776103'],
    ['1 306 277 6103', '3062776103'],
    ['16555512', '16555512'],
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
    ['3062', '(306) 2'],
    ['3062776', '(306) 277-6'],
    ['3062776103', '(306) 277-6103'],
  ])('shows %j as %j', (digits, text) => {
    expect(formatPhone(digits)).toBe(text);
  });
});
