import { z } from 'zod';

import { ApiError, parseJson, request } from './request';

const rejectionSchema = z.object({ message: z.string().min(1) });

export type ProfileDetails = {
  firstName: string;
  lastName: string;
  corporationNumber: string;
  phone: string;
};

export type SubmitResult = { ok: true } | { ok: false; message: string };

/**
 * A 200 answers plain text "OK", so its body is never parsed.
 * A 400 carries a message the form shows, so it is a normal result, not an error.
 */
export async function submitProfile(profile: ProfileDetails): Promise<SubmitResult> {
  const { status, text } = await request('/profile-details', { method: 'POST', body: profile });

  if (status === 200) return { ok: true };
  if (status === 400) return { ok: false, message: parseJson(text, rejectionSchema).message };
  throw new ApiError(`Unexpected status ${status}`);
}
