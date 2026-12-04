import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { copies } from '../constants/copies';
import { renderWithTheme } from '../test/renderWithTheme';
import { ErrorBox } from './ErrorBox';

describe('ErrorBox', () => {
  it('shows the message and announces it', () => {
    renderWithTheme(<ErrorBox message={copies.submit.unreachable} />);

    expect(screen.getByRole('alert')).toHaveTextContent(copies.submit.unreachable);
  });
});
