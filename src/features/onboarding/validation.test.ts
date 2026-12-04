import { describe, expect, it } from 'vitest';
import type { z } from 'zod';

import { copies } from '../../constants/copies';
import { firstNameSchema, lastNameSchema } from './validation';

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
