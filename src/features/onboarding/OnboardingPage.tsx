import { Box, Heading } from '@chakra-ui/react';
import { useState } from 'react';

import { copies } from '../../constants/copies';
import { OnboardingForm } from './OnboardingForm';
import { SuccessView } from './SuccessView';

export function OnboardingPage() {
  const [isSubmitted, setIsSubmitted] = useState(false);

  return (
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
        {isSubmitted ? (
          <SuccessView />
        ) : (
          <OnboardingForm onSubmitted={() => setIsSubmitted(true)} />
        )}
      </Box>
    </Box>
  );
}
