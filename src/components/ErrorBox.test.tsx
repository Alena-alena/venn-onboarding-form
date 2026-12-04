import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithTheme } from '../test/renderWithTheme';
import { ErrorBox } from './ErrorBox';

describe('ErrorBox', () => {
  it('shows the message and announces it', () => {
    const message = 'Invalid phone number';
    renderWithTheme(<ErrorBox message={message} />);

    expect(screen.getByRole('alert')).toHaveTextContent(message);
  });
});
