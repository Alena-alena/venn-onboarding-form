import { Box, Field, Input, InputGroup } from '@chakra-ui/react';
import type { ComponentProps } from 'react';

type FormFieldProps = ComponentProps<typeof Input> & {
  label: string;
  error?: string;
  status?: string;
  addon?: string;
};

export function FormField({ label, error, status, addon, ...inputProps }: FormFieldProps) {
  return (
    <Field.Root required invalid={Boolean(error)} gap="2">
      <Field.Label fontWeight="medium">{label}</Field.Label>
      <InputGroup
        startElement={addon}
        startElementProps={{ ps: '4', pe: '0', color: 'fg', fontSize: 'md' }}
      >
        <Input
          h="control"
          ps={addon ? '10' : '4'}
          pe="4"
          fontSize="md"
          borderRadius="field"
          {...inputProps}
        />
      </InputGroup>
      {/* One line is always reserved, so a one-line message doesn't move the form. */}
      <Box minH="4" textStyle="xs">
        <Field.ErrorText>{error}</Field.ErrorText>
        <Field.HelperText role="status">{status}</Field.HelperText>
      </Box>
    </Field.Root>
  );
}
