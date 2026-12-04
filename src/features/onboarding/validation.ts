import { parsePhoneNumberFromString } from 'libphonenumber-js/min';
import { z } from 'zod';

import { copies } from '../../constants/copies';

const MAX_NAME_LENGTH = 50;

const nameSchema = (text: { required: string; tooLong: string }) =>
  z.string().trim().min(1, text.required).max(MAX_NAME_LENGTH, text.tooLong);

export const firstNameSchema = nameSchema(copies.firstName);
export const lastNameSchema = nameSchema(copies.lastName);

export const corporationNumberSchema = z
  .string()
  .min(1, { error: copies.corporationNumber.required, abort: true })
  .regex(/^\d{9}$/, copies.corporationNumber.wrongLength);

// +1 is shared by Canada, the US and others, so only the area code tells them apart.
function phoneError(phone: string) {
  if (phone === '' || phone === '+1') return copies.phone.required;
  if (!phone.startsWith('+1')) return copies.phone.noCountryCode;
  if (!/^\+1\d{10}$/.test(phone)) return copies.phone.wrongLength;
  if (parsePhoneNumberFromString(phone)?.country !== 'CA') return copies.phone.notCanadian;
  return undefined;
}

export const phoneSchema = z.string().superRefine((phone, ctx) => {
  const error = phoneError(phone);
  if (error) ctx.addIssue({ code: 'custom', message: error });
});
