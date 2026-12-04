import { z } from 'zod';

import { copies } from '../../constants/copies';

const MAX_NAME_LENGTH = 50;

const nameSchema = (text: { required: string; tooLong: string }) =>
  z.string().trim().min(1, text.required).max(MAX_NAME_LENGTH, text.tooLong);

export const firstNameSchema = nameSchema(copies.firstName);
export const lastNameSchema = nameSchema(copies.lastName);
