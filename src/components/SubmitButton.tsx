import { Button } from '@chakra-ui/react';

import { copies } from '../constants/copies';

export function SubmitButton({ loading }: { loading: boolean }) {
  return (
    <Button
      type="submit"
      loading={loading}
      loadingText={copies.submit.sending}
      w="full"
      h="control"
      mt="4"
      borderRadius="field"
      bg="bg.inverted"
      color="fg.inverted"
      fontSize="md"
      fontWeight="medium"
      _disabled={{ opacity: 1, bg: 'fg.muted', cursor: 'progress' }}
    >
      {copies.submit.label}
      <span aria-hidden="true">→</span>
    </Button>
  );
}
