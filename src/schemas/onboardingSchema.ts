import { z } from 'zod';

import { texts } from '../constants/texts';
import { CORPORATION_NUMBER_LENGTH, MAX_NAME_LENGTH } from '../constants/limits';
import { isCanadianNumber, CANADA_PHONE_LENGTH, withCountryCode } from '../utils/phone';

const DIGITS_ONLY = /^\d+$/;

const nameSchema = (text: { required: string; tooLong: string }) =>
  z.string().trim().min(1, text.required).max(MAX_NAME_LENGTH, text.tooLong);

export const firstNameSchema = nameSchema(texts.firstName);
export const lastNameSchema = nameSchema(texts.lastName);

export const corporationNumberSchema = z
  .string()
  .min(1, { error: texts.corporationNumber.required, abort: true })
  .length(CORPORATION_NUMBER_LENGTH, texts.corporationNumber.wrongLength)
  .regex(DIGITS_ONLY, texts.corporationNumber.wrongLength);

export const phoneSchema = z
  .string()
  .min(1, { error: texts.phone.required, abort: true })
  .length(CANADA_PHONE_LENGTH, texts.phone.notCanadian)
  .regex(DIGITS_ONLY, texts.phone.notCanadian)
  .refine(isCanadianNumber, texts.phone.notCanadian)
  .transform(withCountryCode);

export const onboardingSchema = z.object({
  firstName: firstNameSchema,
  lastName: lastNameSchema,
  corporationNumber: corporationNumberSchema,
  phone: phoneSchema,
});

export type OnboardingValues = z.infer<typeof onboardingSchema>;
