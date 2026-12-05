import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { copies } from '../constants/copies';
import { renderWithTheme } from '../test/renderWithTheme';
import { SubmitButton } from './SubmitButton';

describe('SubmitButton', () => {
  it('submits the form', () => {
    renderWithTheme(<SubmitButton loading={false} />);

    const button = screen.getByRole('button', { name: copies.submit.label });
    expect(button).toHaveAttribute('type', 'submit');
    expect(button).toBeEnabled();
  });

  it('shows the sending label and is disabled while loading', () => {
    renderWithTheme(<SubmitButton loading />);

    expect(screen.getByRole('button', { name: copies.submit.sending })).toBeDisabled();
  });
});
