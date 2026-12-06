import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { App } from './App';
import { texts } from './constants/texts';
import { accepted, fakeCheck, fakeSubmit, phoneName, valid } from './test/fakeApi';

const { firstName, lastName, corporationNumber, submit, success } = texts;

describe('App', () => {
  it('is filled and sent with the keyboard only, then shows the thank-you view', async () => {
    fakeCheck(valid);
    fakeSubmit(accepted);
    render(<App />);
    const user = userEvent.setup();
    expect(screen.getByRole('heading', { level: 1, name: texts.title })).toBeVisible();

    await user.tab();
    expect(screen.getByRole('textbox', { name: firstName.label })).toHaveFocus();
    await user.keyboard('Jane');
    await user.tab();
    expect(screen.getByRole('textbox', { name: lastName.label })).toHaveFocus();
    await user.keyboard('Doe');
    await user.tab();
    expect(screen.getByRole('textbox', { name: phoneName })).toHaveFocus();
    await user.keyboard('3062776103');
    await user.tab();
    expect(screen.getByRole('textbox', { name: corporationNumber.label })).toHaveFocus();
    await user.keyboard('123456789');
    await user.tab();
    expect(screen.getByRole('button', { name: submit.label })).toHaveFocus();
    await user.keyboard('{Enter}');

    expect(await screen.findByRole('heading', { name: success.title })).toBeVisible();
    expect(screen.getByText(success.message)).toBeVisible();
    expect(screen.queryByRole('button', { name: submit.label })).not.toBeInTheDocument();
  });
});
