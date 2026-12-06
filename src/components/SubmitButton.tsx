import { Button } from '@chakra-ui/react';

import { texts } from '../constants/texts';

export function SubmitButton({ loading }: { loading: boolean }) {
  return (
    <Button
      type="submit"
      loading={loading}
      loadingText={texts.submit.sending}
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
      {texts.submit.label}
      <span aria-hidden="true">→</span>
    </Button>
  );
}
