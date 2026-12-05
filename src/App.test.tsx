import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { App } from './App';
import { copies } from './constants/copies';
import { server } from './test/server';
import { CANADA_COUNTRY_CODE } from './utils/phone';

const { firstName, lastName, phone, corporationNumber, submit, success } = copies;

const fakeApi = () => {
  server.use(
    http.get('https://api.test/corporation-number/:number', () =>
      HttpResponse.json({ valid: true }),
    ),
    http.post('https://api.test/profile-details', () => new HttpResponse('OK')),
  );
};

const fillAndSubmit = async () => {
  const user = userEvent.setup();
  await user.type(screen.getByRole('textbox', { name: firstName.label }), 'Jane');
  await user.type(screen.getByRole('textbox', { name: lastName.label }), 'Doe');
  await user.type(
    screen.getByRole('textbox', { name: `${phone.label} ${CANADA_COUNTRY_CODE}` }),
    '3062776103',
  );
  await user.type(screen.getByRole('textbox', { name: corporationNumber.label }), '123456789');
  await user.click(screen.getByRole('button', { name: submit.label }));
};

describe('App', () => {
  it('shows the onboarding card with its heading', () => {
    render(<App />);

    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: copies.title })).toBeVisible();
  });

  it('replaces the form with a thank-you message and focuses it once the form is sent', async () => {
    fakeApi();
    render(<App />);

    await fillAndSubmit();

    expect(await screen.findByRole('heading', { name: success.title })).toHaveFocus();
    expect(screen.getByText(success.message)).toBeVisible();
    expect(screen.queryByRole('button', { name: submit.label })).not.toBeInTheDocument();
  });
});
