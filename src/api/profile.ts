import { z } from 'zod';

import type { OnboardingValues } from '../schemas/onboardingSchema';
import { ApiError, parseJson, request } from './request';

const rejectionSchema = z.object({ message: z.string().min(1) });

export type SubmitResult = { ok: true } | { ok: false; message: string };

/** A 200 answers plain text "OK"; a 400 with a message is a normal result, not an error. */
export async function submitProfile(profile: OnboardingValues): Promise<SubmitResult> {
  const { status, text } = await request('/profile-details', { method: 'POST', body: profile });

  if (status === 200) return { ok: true };
  if (status === 400) return { ok: false, message: parseJson(text, rejectionSchema).message };
  throw new ApiError(`Unexpected status ${status}`);
}
