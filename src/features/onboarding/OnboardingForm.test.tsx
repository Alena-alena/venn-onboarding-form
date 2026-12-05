import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { copies } from '../../constants/copies';
import { server } from '../../test/server';
import { renderWithTheme } from '../../test/renderWithTheme';
import { CANADA_COUNTRY_CODE } from '../../utils/phone';
import { OnboardingForm } from './OnboardingForm';

const { firstName, lastName, phone, corporationNumber } = copies;
// The phone field is named with the +1 in front of it, as a screen reader reads it.
const phoneName = `${phone.label} ${CANADA_COUNTRY_CODE}`;
const fields = [firstName, lastName, { ...phone, label: phoneName }, corporationNumber];

const renderForm = (onSubmitted = () => {}) => {
  renderWithTheme(<OnboardingForm onSubmitted={onSubmitted} />);
  return userEvent.setup();
};
type User = ReturnType<typeof renderForm>;

const ENDPOINT = 'https://api.test/corporation-number/:number';
const getNumber = () => screen.getByRole('textbox', { name: corporationNumber.label });

// Fakes the check endpoint and records each number it is asked about.
const fakeApi = (answer: () => Response | Promise<Response>) => {
  const calls: string[] = [];
  server.use(
    http.get(ENDPOINT, ({ params }) => {
      calls.push(String(params.number));
      return answer();
    }),
  );
  return calls;
};
const valid = () => HttpResponse.json({ valid: true });
const invalid = () =>
  HttpResponse.json({ valid: false, message: 'Invalid corporation number' }, { status: 404 });
const unreachable = () => HttpResponse.error();

// Lets a test decide when the fake API answers.
const holdAnswer = () => {
  let send = () => {};
  const sent = new Promise<void>((resolve) => (send = resolve));
  return { send, sent };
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

  describe('corporation number check', () => {
    // Changes the last digit, so the number stays 9 digits and no length error hides the check's message.
    const changeLastDigit = (user: User, digit: string) =>
      user.type(getNumber(), digit, { initialSelectionStart: 8, initialSelectionEnd: 9 });

    it('checks 9 digits with the API once on blur, showing "Checking…" meanwhile', async () => {
      const answer = holdAnswer();
      const calls = fakeApi(async () => {
        await answer.sent;
        return valid();
      });
      const user = renderForm();

      await user.type(getNumber(), '123456789');
      expect(calls).toEqual([]);
      await user.tab();
      expect(screen.getByText(corporationNumber.checking)).toBeVisible();

      answer.send();
      await waitFor(() => {
        expect(screen.queryByText(corporationNumber.checking)).not.toBeInTheDocument();
      });
      expect(calls).toEqual(['123456789']);
      expect(getNumber()).not.toHaveAttribute('aria-invalid');
    });

    it('never calls the API for a number that is not 9 digits', async () => {
      const calls = fakeApi(valid);
      const user = renderForm();

      await user.type(getNumber(), '12345678');
      await user.tab();

      expect(screen.getByText(corporationNumber.wrongLength)).toBeVisible();
      expect(calls).toEqual([]);
    });

    it('shows "Invalid Corporation Number" when the API says so', async () => {
      fakeApi(invalid);
      const user = renderForm();

      await user.type(getNumber(), '000000000');
      await user.tab();

      expect(await screen.findByText(corporationNumber.invalid)).toBeVisible();
      expect(getNumber()).toHaveAttribute('aria-invalid', 'true');
    });

    it('asks to try again when the API cannot be reached', async () => {
      fakeApi(unreachable);
      const user = renderForm();

      await user.type(getNumber(), '123456789');
      await user.tab();

      expect(await screen.findByText(corporationNumber.unverified)).toBeVisible();
    });

    it('does not check the same number twice', async () => {
      const calls = fakeApi(invalid);
      const user = renderForm();

      await user.type(getNumber(), '000000000');
      await user.tab();
      await screen.findByText(corporationNumber.invalid);
      await user.click(getNumber());
      await user.tab();

      expect(calls).toEqual(['000000000']);
    });

    it('checks the same number again after the API could not be reached', async () => {
      let reachable = false;
      const calls = fakeApi(() => (reachable ? valid() : unreachable()));
      const user = renderForm();
      await user.type(getNumber(), '123456789');
      await user.tab();
      await screen.findByText(corporationNumber.unverified);

      reachable = true;
      await user.click(getNumber());
      await user.tab();

      await waitFor(() => {
        expect(screen.queryByText(corporationNumber.unverified)).not.toBeInTheDocument();
      });
      expect(calls).toEqual(['123456789', '123456789']);
    });

    it.each([
      ['an invalid', invalid, corporationNumber.invalid],
      ['a failed', unreachable, corporationNumber.unverified],
    ])(
      'clears "Checking…" on edit and ignores %s late answer for the old number',
      async (_, oldAnswer, text) => {
        const answer = holdAnswer();
        const calls = fakeApi(async () => {
          await answer.sent;
          return oldAnswer();
        });
        const user = renderForm();
        await user.type(getNumber(), '000000000');
        await user.tab();
        expect(screen.getByText(corporationNumber.checking)).toBeVisible();

        await changeLastDigit(user, '1');
        expect(screen.queryByText(corporationNumber.checking)).not.toBeInTheDocument();
        expect(calls).toHaveLength(1);

        answer.send();
        // Nothing should appear, so the test waits a moment for it instead of for a change.
        await expect(screen.findByText(text, {}, { timeout: 300 })).rejects.toThrow();
      },
    );

    it('ignores a failed old check after the number is edited back and checked again', async () => {
      const oldAnswer = holdAnswer();
      const newAnswer = holdAnswer();
      const calls = fakeApi(async () => {
        const isOldCheck = calls.length === 1;
        await (isOldCheck ? oldAnswer.sent : newAnswer.sent);
        return isOldCheck ? unreachable() : invalid();
      });
      const user = renderForm();
      await user.type(getNumber(), '000000000');
      await user.tab();
      await changeLastDigit(user, '1');
      await changeLastDigit(user, '0');
      await user.tab();
      expect(calls).toEqual(['000000000', '000000000']);

      oldAnswer.send();
      newAnswer.send();

      expect(await screen.findByText(corporationNumber.invalid)).toBeVisible();
      expect(screen.queryByText(corporationNumber.unverified)).not.toBeInTheDocument();
    });
  });

  describe('submit', () => {
    // Fakes the profile endpoint and records each body it receives.
    const fakeSubmit = (answer: () => Response | Promise<Response>) => {
      const bodies: unknown[] = [];
      server.use(
        http.post('https://api.test/profile-details', async ({ request }) => {
          bodies.push(await request.json());
          return answer();
        }),
      );
      return bodies;
    };
    const accepted = () => new HttpResponse('OK');

    beforeEach(() => {
      fakeSubmit(accepted);
    });

    const submitButton = () => screen.getByRole('button', { name: copies.submit.label });
    const submit = (user: User) => user.click(submitButton());

    const fillForm = async (user: User, number: string) => {
      await user.type(screen.getByRole('textbox', { name: firstName.label }), 'Jane');
      await user.type(screen.getByRole('textbox', { name: lastName.label }), 'Doe');
      await user.type(screen.getByRole('textbox', { name: phoneName }), '3062776103');
      await user.type(getNumber(), number);
    };

    it('shows every error, focuses the first field and sends nothing when empty', async () => {
      const calls = fakeApi(valid);
      const user = renderForm();

      await submit(user);

      for (const field of [firstName, lastName, phone, corporationNumber]) {
        expect(screen.getByText(field.required)).toBeVisible();
      }
      expect(screen.getByRole('textbox', { name: firstName.label })).toHaveFocus();
      expect(calls).toEqual([]);
    });

    it('checks a number that was not checked yet', async () => {
      const calls = fakeApi(valid);
      const user = renderForm();
      await fillForm(user, '123456789');

      await user.keyboard('{Enter}');

      await waitFor(() => {
        expect(calls).toEqual(['123456789']);
      });
      expect(screen.queryByText(corporationNumber.invalid)).not.toBeInTheDocument();
    });

    it('waits for a check on its way instead of starting another', async () => {
      const answer = holdAnswer();
      const calls = fakeApi(async () => {
        await answer.sent;
        return valid();
      });
      const user = renderForm();
      await fillForm(user, '123456789');

      await submit(user);
      expect(screen.getByRole('button', { name: copies.submit.sending })).toBeDisabled();

      answer.send();
      await waitFor(() => {
        expect(submitButton()).toBeEnabled();
      });
      expect(calls).toEqual(['123456789']);
    });

    it('reuses the answer for a number already checked', async () => {
      const calls = fakeApi(valid);
      const bodies = fakeSubmit(accepted);
      const user = renderForm();
      await fillForm(user, '123456789');
      await user.tab();
      await waitFor(() => {
        expect(screen.queryByText(corporationNumber.checking)).not.toBeInTheDocument();
      });

      await submit(user);

      await waitFor(() => {
        expect(bodies).toHaveLength(1);
      });
      expect(calls).toEqual(['123456789']);
    });

    it('stops at an invalid number and focuses its field', async () => {
      fakeApi(invalid);
      const user = renderForm();
      await fillForm(user, '000000000');

      await submit(user);

      expect(await screen.findByText(corporationNumber.invalid)).toBeVisible();
      expect(getNumber()).toHaveFocus();
    });

    it('stops when the number cannot be verified and checks again on the next submit', async () => {
      const calls = fakeApi(unreachable);
      const user = renderForm();
      await fillForm(user, '123456789');

      await user.keyboard('{Enter}');

      expect(await screen.findByText(corporationNumber.unverified)).toBeVisible();
      expect(getNumber()).toHaveFocus();

      await user.keyboard('{Enter}');

      await waitFor(() => {
        expect(calls).toEqual(['123456789', '123456789']);
      });
    });

    it('sends the four fields once, even on a double click', async () => {
      const answer = holdAnswer();
      fakeApi(valid);
      const bodies = fakeSubmit(async () => {
        await answer.sent;
        return accepted();
      });
      const onSubmitted = vi.fn();
      const user = renderForm(onSubmitted);
      await fillForm(user, '123456789');

      await user.dblClick(submitButton());
      answer.send();

      await waitFor(() => {
        expect(bodies).toEqual([
          {
            firstName: 'Jane',
            lastName: 'Doe',
            corporationNumber: '123456789',
            phone: '+13062776103',
          },
        ]);
      });
      expect(onSubmitted).toHaveBeenCalledOnce();
    });

    it("shows the server's message and keeps the input on 400", async () => {
      fakeApi(valid);
      fakeSubmit(() => HttpResponse.json({ message: 'Invalid phone number' }, { status: 400 }));
      const onSubmitted = vi.fn();
      const user = renderForm(onSubmitted);
      await fillForm(user, '123456789');

      await submit(user);

      expect(await screen.findByRole('alert')).toHaveTextContent('Invalid phone number');
      expect(onSubmitted).not.toHaveBeenCalled();
      expect(screen.getByRole('textbox', { name: firstName.label })).toHaveValue('Jane');
      expect(getNumber()).toHaveValue('123456789');

      await user.type(screen.getByRole('textbox', { name: lastName.label }), 's');

      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('asks to try again when the form cannot be sent', async () => {
      fakeApi(valid);
      fakeSubmit(() => HttpResponse.error());
      const onSubmitted = vi.fn();
      const user = renderForm(onSubmitted);
      await fillForm(user, '123456789');

      await submit(user);

      expect(await screen.findByRole('alert')).toHaveTextContent(copies.submit.failed);
      expect(onSubmitted).not.toHaveBeenCalled();
    });

    it('locks every field from submit until it ends', async () => {
      const answer = holdAnswer();
      fakeApi(async () => {
        await answer.sent;
        return valid();
      });
      fakeSubmit(() => HttpResponse.json({ message: 'Invalid phone number' }, { status: 400 }));
      const user = renderForm();
      await fillForm(user, '123456789');
      await submit(user);

      await user.type(getNumber(), '{Backspace}0');

      expect(getNumber()).toHaveValue('123456789');
      screen.getAllByRole('textbox').forEach((field) => {
        expect(field).toHaveAttribute('readonly');
      });

      answer.send();
      await screen.findByRole('alert');
      screen.getAllByRole('textbox').forEach((field) => {
        expect(field).not.toHaveAttribute('readonly');
      });
    });
  });
});
