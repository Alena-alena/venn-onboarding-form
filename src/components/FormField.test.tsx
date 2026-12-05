import { screen, waitFor } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';

import { copies } from '../constants/copies';
import { renderWithTheme } from '../test/renderWithTheme';
import { CANADA_COUNTRY_CODE } from '../utils/phone';
import { FormField } from './FormField';

const { firstName, corporationNumber, phone } = copies;

describe('FormField', () => {
  it('is found by its label and marked required', () => {
    renderWithTheme(<FormField label={firstName.label} />);

    const input = screen.getByRole('textbox', { name: firstName.label });
    expect(input).toBeRequired();
    expect(input).not.toHaveAttribute('aria-invalid');
  });

  it('announces an error that appears later and ties it to the input', async () => {
    const { rerender } = renderWithTheme(<FormField label={firstName.label} />);
    const messages = screen.getByRole('status').parentElement;

    rerender(<FormField label={firstName.label} error={firstName.required} />);

    const input = screen.getByRole('textbox', { name: firstName.label });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    await waitFor(() => {
      expect(input).toHaveAccessibleDescription(new RegExp(firstName.required));
    });
    expect(messages).toHaveAttribute('aria-live', 'polite');
    expect(messages).toContainElement(screen.getByText(firstName.required));
  });

  it('shows a status in a polite live region tied to the input', () => {
    const label = corporationNumber.label;
    const status = 'Checking';
    const { rerender } = renderWithTheme(<FormField label={label} />);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();

    rerender(<FormField label={label} status={status} />);

    const input = screen.getByRole('textbox', { name: label });
    expect(screen.getByRole('status')).toHaveTextContent(status);
    expect(input).toHaveAccessibleDescription(new RegExp(status));
    expect(input).not.toHaveAttribute('aria-invalid');
  });

  it('shows fixed text in front of the input and reads it with the label', () => {
    renderWithTheme(<FormField label={phone.label} addon={CANADA_COUNTRY_CODE} />);

    expect(screen.getByText(CANADA_COUNTRY_CODE, { selector: '[aria-hidden]' })).toBeVisible();
    expect(
      screen.getByRole('textbox', { name: `${phone.label} ${CANADA_COUNTRY_CODE}` }),
    ).toBeVisible();
  });

  it('passes a ref to the input', () => {
    const ref = createRef<HTMLInputElement>();
    renderWithTheme(<FormField label={firstName.label} ref={ref} />);

    expect(ref.current).toBe(screen.getByRole('textbox', { name: firstName.label }));
  });
});
