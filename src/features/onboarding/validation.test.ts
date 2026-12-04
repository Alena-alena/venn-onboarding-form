import { describe, expect, it } from 'vitest';
import type { z } from 'zod';

import { copies } from '../../constants/copies';
import {
  corporationNumberSchema,
  firstNameSchema,
  lastNameSchema,
  phoneSchema,
} from './validation';

const errorOf = (schema: z.ZodType, value: string) =>
  schema.safeParse(value).error?.issues[0]?.message;

describe.each([
  ['first name', firstNameSchema, copies.firstName],
  ['last name', lastNameSchema, copies.lastName],
])('%s', (_name, schema, text) => {
  it.each([
    ['empty', ''],
    ['only spaces', '   '],
  ])('is required: %s', (_case, value) => {
    expect(errorOf(schema, value)).toBe(text.required);
  });

  it('accepts 50 characters and rejects 51', () => {
    expect(errorOf(schema, 'a'.repeat(50))).toBeUndefined();
    expect(errorOf(schema, 'a'.repeat(51))).toBe(text.tooLong);
  });

  it('trims spaces before checking and returns the trimmed name', () => {
    expect(schema.parse(`  ${'a'.repeat(50)}  `)).toBe('a'.repeat(50));
  });
});

describe('corporation number', () => {
  const text = copies.corporationNumber;

  it('accepts 9 digits', () => {
    expect(errorOf(corporationNumberSchema, '123456789')).toBeUndefined();
  });

  it('is required', () => {
    expect(errorOf(corporationNumberSchema, '')).toBe(text.required);
  });

  it.each([
    ['8 digits', '12345678'],
    ['10 digits', '1234567890'],
    ['letters', '12345678a'],
    ['spaces', '123 456 789'],
  ])('must be 9 digits: %s', (_case, value) => {
    expect(errorOf(corporationNumberSchema, value)).toBe(text.wrongLength);
  });
});

describe('phone', () => {
  const text = copies.phone;

  it('accepts a Canadian number', () => {
    expect(errorOf(phoneSchema, '+13062776103')).toBeUndefined();
  });

  it.each([
    ['empty', '', text.required],
    ['only +1', '+1', text.required],
    ['no +1', '3062776103', text.noCountryCode],
    ['another country code', '+443062776103', text.noCountryCode],
    ['9 digits', '+1306277610', text.wrongLength],
    ['11 digits', '+130627761033', text.wrongLength],
    ['dashes', '+1306-277-6103', text.wrongLength],
    ['spaces', '+1 306 277 6103', text.wrongLength],
    ['a US number', '+12125551234', text.notCanadian],
    ['an unused area code', '+15555555555', text.notCanadian],
  ])('rejects %s', (_case, value, message) => {
    expect(errorOf(phoneSchema, value)).toBe(message);
  });
});
