import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { copies } from '../../constants/copies';
import { renderWithTheme } from '../../test/renderWithTheme';
import { CANADA_COUNTRY_CODE } from '../../utils/phone';
import { OnboardingForm } from './OnboardingForm';

const { firstName, lastName, phone, corporationNumber } = copies;
// The phone field is named with the +1 in front of it, as a screen reader reads it.
const phoneName = `${phone.label} ${CANADA_COUNTRY_CODE}`;
const fields = [firstName, lastName, { ...phone, label: phoneName }, corporationNumber];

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

  describe('phone field', () => {
    const getPhone = () => screen.getByRole<HTMLInputElement>('textbox', { name: phoneName });

    it('formats the number while typing and ignores anything but digits', async () => {
      const user = renderForm();

      await user.type(getPhone(), '306a-277610399');

      expect(getPhone()).toHaveValue('(306) 277-6103');
    });

    it.each(['+1 (306) 277-6103', '1 306 277 6103', '306.277.6103'])(
      'formats a pasted %j without the country code',
      async (pasted) => {
        const user = renderForm();

        await user.click(getPhone());
        await user.paste(pasted);

        expect(getPhone()).toHaveValue('(306) 277-6103');
      },
    );

    it('keeps the caret after a digit typed in the middle', async () => {
      const user = renderForm();
      await user.type(getPhone(), '3062776103');

      await user.type(getPhone(), '5', { initialSelectionStart: 6, initialSelectionEnd: 6 });

      expect(getPhone()).toHaveValue('(306) 527-7610');
      expect(getPhone()).toHaveProperty('selectionStart', 7);
    });

    it('removes a digit, not a bracket, with Backspace', async () => {
      const user = renderForm();
      await user.type(getPhone(), '306');
      getPhone().setSelectionRange(5, 5);

      await user.keyboard('{Backspace}');

      expect(getPhone()).toHaveValue('(30)');
    });

    it('removes a digit, not a bracket or space, with Delete', async () => {
      const user = renderForm();
      await user.type(getPhone(), '3062');
      getPhone().setSelectionRange(4, 4);

      await user.keyboard('{Delete}');

      expect(getPhone()).toHaveValue('(306)');
    });

    it('keeps an area code with a 1 in it when its first digit is deleted', async () => {
      const user = renderForm();
      await user.type(getPhone(), '4165551234');
      getPhone().setSelectionRange(2, 2);

      await user.keyboard('{Backspace}');

      expect(getPhone()).toHaveValue('(165) 551-234');
      expect(getPhone()).toHaveProperty('selectionStart', 0);
    });

    it('checks the digits, not the formatting, on blur', async () => {
      const user = renderForm();

      await user.type(getPhone(), '2125551234');
      await user.tab();
      expect(screen.getByText(phone.notCanadian)).toBeVisible();

      await user.clear(getPhone());
      await user.type(getPhone(), '3062776103');
      expect(screen.queryByText(phone.notCanadian)).not.toBeInTheDocument();
    });
  });
});
