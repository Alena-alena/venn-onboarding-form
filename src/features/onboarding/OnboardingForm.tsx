import { SimpleGrid, Stack } from '@chakra-ui/react';

import { FormField } from '../../components/FormField';
import { copies } from '../../constants/copies';
import {
  CANADA_COUNTRY_CODE,
  formatPhoneInput,
  skipFormattingOnDelete,
  toPhoneDigits,
} from '../../utils/phone';
import { useOnboardingForm } from './useOnboardingForm';

export function OnboardingForm() {
  const { firstName, lastName, phone, corporationNumber } = copies;
  const { register, formState } = useOnboardingForm();
  const { errors } = formState;

  return (
    <Stack asChild gap="2.5">
      <form noValidate>
        <SimpleGrid columns={{ base: 1, sm: 2 }} columnGap="6" rowGap="2.5">
          <FormField
            label={firstName.label}
            error={errors.firstName?.message}
            autoComplete="given-name"
            {...register('firstName')}
          />
          <FormField
            label={lastName.label}
            error={errors.lastName?.message}
            autoComplete="family-name"
            {...register('lastName')}
          />
        </SimpleGrid>
        <FormField
          label={phone.label}
          error={errors.phone?.message}
          addon={CANADA_COUNTRY_CODE}
          type="tel"
          autoComplete="tel-national"
          {...register('phone', { setValueAs: toPhoneDigits, onChange: formatPhoneInput })}
          onKeyDown={skipFormattingOnDelete}
        />
        <FormField
          label={corporationNumber.label}
          error={errors.corporationNumber?.message}
          inputMode="numeric"
          autoComplete="off"
          {...register('corporationNumber')}
        />
      </form>
    </Stack>
  );
}
