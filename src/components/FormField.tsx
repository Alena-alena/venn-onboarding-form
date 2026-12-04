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
        startAddon={addon}
        startAddonProps={{ borderColor: 'brand.fieldLine', borderStartRadius: 'field' }}
      >
        <Input
          h="control"
          px="4"
          fontSize="md"
          borderRadius="field"
          borderColor="brand.fieldLine"
          _placeholder={{ color: 'brand.placeholder' }}
          _invalid={{ borderColor: 'brand.error' }}
          {...inputProps}
        />
      </InputGroup>
      {/* One line is always reserved, so a one-line message doesn't move the form. */}
      <Box minH="4" textStyle="xs">
        <Field.ErrorText role="alert" color="brand.error">
          {error}
        </Field.ErrorText>
        <Field.HelperText role="status" color="brand.muted">
          {status}
        </Field.HelperText>
      </Box>
    </Field.Root>
  );
}
