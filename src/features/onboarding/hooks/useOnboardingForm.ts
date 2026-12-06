import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { onboardingSchema } from '../../../schemas/onboardingSchema';

export function useOnboardingForm() {
  return useForm({
    mode: 'onTouched',
    resolver: zodResolver(onboardingSchema),
    defaultValues: { firstName: '', lastName: '', phone: '', corporationNumber: '' },
  });
}
