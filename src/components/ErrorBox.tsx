import { Box } from '@chakra-ui/react';

export function ErrorBox({ message }: { message: string }) {
  return (
    <Box
      role="alert"
      bg="bg.error"
      color="fg.error"
      borderRadius="field"
      px="4"
      py="3"
      textStyle="sm"
    >
      {message}
    </Box>
  );
}
