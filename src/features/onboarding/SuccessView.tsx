import { Circle, Heading, Stack, Text } from '@chakra-ui/react';

import { texts } from '../../constants/texts';

export function SuccessView() {
  return (
    <Stack align="center" textAlign="center" gap="2" pb="2">
      <Circle size="12" bg="bg.inverted" color="fg.inverted" fontSize="xl" aria-hidden="true">
        ✓
      </Circle>
      <Heading as="h2" fontSize="2xl" fontWeight="medium">
        {texts.success.title}
      </Heading>
      <Text color="fg.muted">{texts.success.message}</Text>
    </Stack>
  );
}
