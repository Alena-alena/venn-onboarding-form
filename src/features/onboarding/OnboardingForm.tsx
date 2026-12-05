import { SimpleGrid, Stack } from '@chakra-ui/react';

import { FormField } from '../../components/FormField';
import { copies } from '../../constants/copies';
import { COUNTRY_CODE } from '../../utils/phone';

export function OnboardingForm() {
  const { firstName, lastName, phone, corporationNumber } = copies;

  return (
    <Stack asChild gap="2.5">
      <form noValidate>
        <SimpleGrid columns={{ base: 1, sm: 2 }} columnGap="6" rowGap="2.5">
          <FormField label={firstName.label} autoComplete="given-name" />
          <FormField label={lastName.label} autoComplete="family-name" />
        </SimpleGrid>
        <FormField
          label={phone.label}
          addon={COUNTRY_CODE}
          type="tel"
          autoComplete="tel-national"
        />
        <FormField label={corporationNumber.label} inputMode="numeric" autoComplete="off" />
      </form>
    </Stack>
  );
}
