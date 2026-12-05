import { Box, Heading } from '@chakra-ui/react';

import { copies } from '../../constants/copies';
import { OnboardingForm } from './OnboardingForm';

export function OnboardingPage() {
  return (
    // On a phone the card stays at the top, so the keyboard doesn't move it.
    <Box
      as="main"
      minH="dvh"
      display={{ md: 'flex' }}
      alignItems="center"
      px={{ base: 4, md: 6 }}
      py={{ base: 7, md: 16 }}
    >
      <Box
        w="full"
        maxW="card"
        mx="auto"
        bg="bg.panel"
        border="sm"
        borderColor="border.muted"
        borderRadius="card"
        p={{ base: 5, md: 8 }}
      >
        <Heading
          as="h1"
          fontSize="title"
          lineHeight="title"
          fontWeight="normal"
          textAlign="center"
          mb="8"
        >
          {copies.title}
        </Heading>
        <OnboardingForm />
      </Box>
    </Box>
  );
}
