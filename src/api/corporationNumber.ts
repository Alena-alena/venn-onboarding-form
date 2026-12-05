import { z } from 'zod';

import { ApiError, parseJson, request } from './request';

const answerSchema = z.object({ valid: z.boolean() });

// An invalid number comes back as 404 with { valid: false }: a normal answer, not an error.
export async function checkCorporationNumber(number: string) {
  const path = `/corporation-number/${encodeURIComponent(number)}`;
  const { status, text } = await request(path);

  if (status !== 200 && status !== 404) {
    throw new ApiError(`Unexpected status ${status}`);
  }
  return parseJson(text, answerSchema).valid;
}
