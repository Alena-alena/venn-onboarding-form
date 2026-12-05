import { z } from 'zod';

import { copies } from '../constants/copies';
import { isCanadianNumber, CANADA_PHONE_LENGTH, withCountryCode } from '../utils/phone';

const MAX_NAME_LENGTH = 50;

const nameSchema = (text: { required: string; tooLong: string }) =>
  z.string().trim().min(1, text.required).max(MAX_NAME_LENGTH, text.tooLong);

export const firstNameSchema = nameSchema(copies.firstName);
export const lastNameSchema = nameSchema(copies.lastName);

export const corporationNumberSchema = z
  .string()
  .min(1, { error: copies.corporationNumber.required, abort: true })
  .regex(/^\d{9}$/, copies.corporationNumber.wrongLength);

export const phoneSchema = z
  .string()
  .min(1, { error: copies.phone.required, abort: true })
  .length(CANADA_PHONE_LENGTH, copies.phone.notCanadian)
  .regex(/^\d+$/, copies.phone.notCanadian)
  .refine(isCanadianNumber, copies.phone.notCanadian)
  .transform(withCountryCode);

export const onboardingSchema = z.object({
  firstName: firstNameSchema,
  lastName: lastNameSchema,
  corporationNumber: corporationNumberSchema,
  phone: phoneSchema,
});

export type OnboardingValues = z.infer<typeof onboardingSchema>;
