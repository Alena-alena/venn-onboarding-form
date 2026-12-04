import { Box, Heading } from '@chakra-ui/react';

import { copies } from '../../constants/copies';

export function OnboardingPage() {
  return (
    <Box as="main" minH="dvh" px={{ base: 4, md: 6 }} py={{ base: 7, md: 16 }}>
      <Box
        maxW="card"
        mx="auto"
        bg="brand.surface"
        border="sm"
        borderColor="brand.cardLine"
        borderRadius="card"
        p={{ base: 5, md: 8 }}
      >
        <Heading as="h1" fontSize="title" lineHeight="title" fontWeight="normal" textAlign="center">
          {copies.title}
        </Heading>
      </Box>
    </Box>
  );
}
