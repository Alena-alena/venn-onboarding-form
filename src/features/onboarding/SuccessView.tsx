import { Circle, Heading, Stack, Text } from '@chakra-ui/react';
import { useEffect, useRef } from 'react';

import { copies } from '../../constants/copies';

export function SuccessView() {
  const titleRef = useRef<HTMLHeadingElement>(null);

  // The focused Submit button is gone, so focus moves here and screen readers read the result.
  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  return (
    <Stack align="center" textAlign="center" gap="2" pb="2">
      <Circle size="12" bg="bg.inverted" color="fg.inverted" fontSize="xl" aria-hidden="true">
        ✓
      </Circle>
      <Heading
        as="h2"
        ref={titleRef}
        tabIndex={-1}
        outline="none"
        fontSize="2xl"
        fontWeight="medium"
      >
        {copies.success.title}
      </Heading>
      <Text color="fg.muted">{copies.success.message}</Text>
    </Stack>
  );
}
