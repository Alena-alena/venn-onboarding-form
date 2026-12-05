import { Box, Heading } from '@chakra-ui/react';

import { copies } from '../../constants/copies';
import { OnboardingForm } from './OnboardingForm';

export function OnboardingPage() {
  return (
    <Box as="main" minH="dvh" px={{ base: 4, md: 6 }} py={{ base: 7, md: 16 }}>
      <Box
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
          mb="6"
        >
          {copies.title}
        </Heading>
        <OnboardingForm />
      </Box>
    </Box>
  );
}
