import { useState } from 'react';

import { submitProfile } from '../../api/profile';
import { copies } from '../../constants/copies';
import type { OnboardingValues } from '../../schemas/onboardingSchema';

export function useSubmitProfile() {
  const [error, setError] = useState<string>();
  const clearError = () => setError(undefined);

  async function submit(values: OnboardingValues) {
    clearError();
    try {
      const result = await submitProfile(values);
      if (!result.ok) setError(result.message);
      return result.ok;
    } catch {
      setError(copies.submit.failed);
      return false;
    }
  }

  return { submit, clearError, error };
}
