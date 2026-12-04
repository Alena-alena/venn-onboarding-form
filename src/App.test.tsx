import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { App } from './App';
import { copies } from './constants/copies';

describe('App', () => {
  it('shows the onboarding card with its heading', () => {
    render(<App />);

    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: copies.title })).toBeVisible();
  });
});
