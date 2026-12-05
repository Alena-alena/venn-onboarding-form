import { describe, expect, it } from 'vitest';
import type { z } from 'zod';

import { copies } from '../constants/copies';
import {
  corporationNumberSchema,
  firstNameSchema,
  lastNameSchema,
  onboardingSchema,
  phoneSchema,
} from './onboardingSchema';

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

  it('accepts a Canadian number and adds +1', () => {
    expect(phoneSchema.parse('3062776103')).toBe('+13062776103');
  });

  it('is required', () => {
    expect(errorOf(phoneSchema, '')).toBe(text.required);
  });

  it.each([
    ['9 digits', '306277610'],
    ['11 digits', '30627761033'],
    ['a US number', '2125551234'],
    ['an unused area code', '5555555555'],
    ['an unused exchange', '3060000000'],
    ['an area code starting with 1', '1306277610'],
    ['letters', 'abc'],
    ['a formatted number', '(306) 277-6103'],
  ])('rejects %s as not Canadian', (_case, value) => {
    expect(errorOf(phoneSchema, value)).toBe(text.notCanadian);
  });
});

describe('onboarding form', () => {
  const valid = {
    firstName: 'Jane',
    lastName: 'Doe',
    corporationNumber: '123456789',
    phone: '3062776103',
  };

  const sent = { ...valid, phone: '+13062776103' };

  it('accepts a valid form, trims the names and adds +1 to the phone', () => {
    expect(onboardingSchema.parse({ ...valid, firstName: ' Jane ', lastName: ' Doe ' })).toEqual(
      sent,
    );
  });

  it('drops fields the API does not take', () => {
    expect(onboardingSchema.parse({ ...valid, extra: 'x' })).toEqual(sent);
  });

  const errorsOf = (form: Record<string, string>) =>
    onboardingSchema
      .safeParse(form)
      .error?.issues.map((issue) => [issue.path.join('.'), issue.message]);

  it('reports each error under its own field', () => {
    expect(errorsOf({ firstName: '', lastName: '', corporationNumber: '', phone: '' })).toEqual([
      ['firstName', copies.firstName.required],
      ['lastName', copies.lastName.required],
      ['corporationNumber', copies.corporationNumber.required],
      ['phone', copies.phone.required],
    ]);

    const long = 'a'.repeat(51);
    const form = {
      firstName: long,
      lastName: long,
      corporationNumber: '123',
      phone: '2125551234',
    };
    expect(errorsOf(form)).toEqual([
      ['firstName', copies.firstName.tooLong],
      ['lastName', copies.lastName.tooLong],
      ['corporationNumber', copies.corporationNumber.wrongLength],
      ['phone', copies.phone.notCanadian],
    ]);
  });
});
