import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { copies } from '../../constants/copies';
import { renderWithTheme } from '../../test/renderWithTheme';
import { OnboardingForm } from './OnboardingForm';

const { firstName, lastName, phone, corporationNumber } = copies;
const fields = [firstName, lastName, phone, corporationNumber];

const renderForm = () => {
  renderWithTheme(<OnboardingForm />);
  return userEvent.setup();
};

describe('OnboardingForm', () => {
  it.each(fields)('shows the required $label field', ({ label }) => {
    renderForm();

    expect(screen.getByRole('textbox', { name: label })).toBeRequired();
  });

  it('shows no error while the user is still in a field', async () => {
    const user = renderForm();
    const input = screen.getByRole('textbox', { name: firstName.label });

    await user.type(input, 'A');
    await user.clear(input);

    expect(input).not.toHaveAttribute('aria-invalid');
    expect(screen.queryByText(firstName.required)).not.toBeInTheDocument();
  });

  it.each(fields)('shows "$required" when $label is left empty', async ({ label, required }) => {
    const user = renderForm();
    const input = screen.getByRole('textbox', { name: label });

    await user.click(input);
    await user.tab();

    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription(new RegExp(required));
  });

  it('checks each field on its own blur only', async () => {
    const user = renderForm();

    await user.click(screen.getByRole('textbox', { name: firstName.label }));
    await user.tab();

    expect(screen.getByText(firstName.required)).toBeVisible();
    expect(screen.queryByText(lastName.required)).not.toBeInTheDocument();
  });

  it('clears an error as soon as it is fixed, without another blur', async () => {
    const user = renderForm();
    const input = screen.getByRole('textbox', { name: corporationNumber.label });

    await user.type(input, '12345678');
    await user.tab();
    expect(screen.getByText(corporationNumber.wrongLength)).toBeVisible();

    await user.type(input, '9');

    expect(screen.queryByText(corporationNumber.wrongLength)).not.toBeInTheDocument();
    expect(input).not.toHaveAttribute('aria-invalid');
  });
});
