import { SimpleGrid, Stack } from '@chakra-ui/react';
import type { FocusEvent } from 'react';

import { ErrorBox } from '../../components/ErrorBox';
import { FormField } from '../../components/FormField';
import { SubmitButton } from '../../components/SubmitButton';
import { texts } from '../../constants/texts';
import type { OnboardingValues } from '../../schemas/onboardingSchema';
import {
  CANADA_COUNTRY_CODE,
  formatPhoneInput,
  skipFormattingOnDelete,
  toPhoneDigits,
} from '../../utils/phone';
import { useCorporationCheck } from './hooks/useCorporationCheck';
import { useOnboardingForm } from './hooks/useOnboardingForm';
import { useSubmitProfile } from './hooks/useSubmitProfile';

export function OnboardingForm({ onSubmitted }: { onSubmitted: () => void }) {
  const { firstName, lastName, phone, corporationNumber } = texts;
  const { register, formState, handleSubmit, setFocus } = useOnboardingForm();
  const { errors, isSubmitting } = formState;
  const corporationCheck = useCorporationCheck();
  const profile = useSubmitProfile();
  // Read-only, not disabled, so the values stay in the form and in the tab order.
  const fieldProps = { readOnly: isSubmitting };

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
            {...fieldProps}
            {...register('firstName')}
          />
          <FormField
            label={lastName.label}
            error={errors.lastName?.message}
            autoComplete="family-name"
            {...fieldProps}
            {...register('lastName')}
          />
        </SimpleGrid>
        <FormField
          label={phone.label}
          error={errors.phone?.message}
          addon={CANADA_COUNTRY_CODE}
          type="tel"
          autoComplete="tel-national"
          {...fieldProps}
          {...register('phone', { setValueAs: toPhoneDigits, onChange: formatPhoneInput })}
          onKeyDown={skipFormattingOnDelete}
        />
        <FormField
          label={corporationNumber.label}
          error={errors.corporationNumber?.message ?? corporationCheck.error}
          status={corporationCheck.status}
          inputMode="numeric"
          autoComplete="off"
          {...fieldProps}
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
