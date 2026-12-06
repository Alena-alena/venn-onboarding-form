import { Box, Field, Input, InputGroup, VisuallyHidden } from '@chakra-ui/react';
import type { ComponentProps } from 'react';

type FormFieldProps = ComponentProps<typeof Input> & {
  label: string;
  error?: string;
  status?: string;
  addon?: string;
};

export function FormField({ label, error, status, addon, ...inputProps }: FormFieldProps) {
  return (
    <Field.Root required invalid={Boolean(error)} gap="1">
      <Field.Label fontWeight="medium" mb="1">
        {label}
        {/* The addon is drawn outside the input, so screen readers hear it with the label instead. */}
        {addon && <VisuallyHidden> {addon}</VisuallyHidden>}
      </Field.Label>
      <InputGroup
        startElement={addon}
        startElementProps={{ ps: '4', pe: '0', color: 'fg', fontSize: 'md', 'aria-hidden': true }}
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
      {/* Always there, so a message that appears later is announced and doesn't move the form. */}
      <Box minH="4" textStyle="xs" role="status">
        {/* Chakra makes the error a live region too; off, so screen readers don't read it twice. */}
        <Field.ErrorText aria-live="off">{error}</Field.ErrorText>
        <Field.HelperText>{status}</Field.HelperText>
      </Box>
    </Field.Root>
  );
}
