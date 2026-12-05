import { SimpleGrid, Stack } from '@chakra-ui/react';
import type { FocusEvent } from 'react';

import { ErrorBox } from '../../components/ErrorBox';
import { FormField } from '../../components/FormField';
import { SubmitButton } from '../../components/SubmitButton';
import { copies } from '../../constants/copies';
import type { OnboardingValues } from '../../schemas/onboardingSchema';
import {
  CANADA_COUNTRY_CODE,
  formatPhoneInput,
  skipFormattingOnDelete,
  toPhoneDigits,
} from '../../utils/phone';
import { useCorporationCheck } from './useCorporationCheck';
import { useOnboardingForm } from './useOnboardingForm';
import { useSubmitProfile } from './useSubmitProfile';

export function OnboardingForm({ onSubmitted }: { onSubmitted: () => void }) {
  const { firstName, lastName, phone, corporationNumber } = copies;
  const { register, formState, handleSubmit, setFocus } = useOnboardingForm();
  const { errors, isSubmitting } = formState;
  const corporationCheck = useCorporationCheck();
  const profile = useSubmitProfile();

  // Runs only when every field passes; React Hook Form focuses the first error itself.
  async function onValid(values: OnboardingValues) {
    const isNumberValid = await corporationCheck.isValid(values.corporationNumber);
    if (!isNumberValid) {
      setFocus('corporationNumber');
      return;
    }
    if (await profile.submit(values)) onSubmitted();
  }

  return (
    <Stack asChild gap="1.5">
      <form noValidate onSubmit={handleSubmit(onValid)} onChange={profile.clearError}>
        <SimpleGrid columns={{ base: 1, sm: 2 }} columnGap="6" rowGap="1.5">
          <FormField
            label={firstName.label}
            error={errors.firstName?.message}
            autoComplete="given-name"
            readOnly={isSubmitting}
            {...register('firstName')}
          />
          <FormField
            label={lastName.label}
            error={errors.lastName?.message}
            autoComplete="family-name"
            readOnly={isSubmitting}
            {...register('lastName')}
          />
        </SimpleGrid>
        <FormField
          label={phone.label}
          error={errors.phone?.message}
          addon={CANADA_COUNTRY_CODE}
          type="tel"
          autoComplete="tel-national"
          readOnly={isSubmitting}
          {...register('phone', { setValueAs: toPhoneDigits, onChange: formatPhoneInput })}
          onKeyDown={skipFormattingOnDelete}
        />
        <FormField
          label={corporationNumber.label}
          error={errors.corporationNumber?.message ?? corporationCheck.error}
          status={corporationCheck.status}
          inputMode="numeric"
          autoComplete="off"
          readOnly={isSubmitting}
          {...register('corporationNumber', {
            onChange: corporationCheck.reset,
            onBlur: (event: FocusEvent<HTMLInputElement>) =>
              corporationCheck.check(event.target.value),
          })}
        />
        {profile.error && <ErrorBox message={profile.error} />}
        <SubmitButton loading={isSubmitting} />
      </form>
    </Stack>
  );
}
