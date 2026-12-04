import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { copies } from '../../constants/copies';
import { renderWithTheme } from '../../test/renderWithTheme';
import { OnboardingForm } from './OnboardingForm';

describe('OnboardingForm', () => {
  it.each([copies.firstName, copies.lastName, copies.phone, copies.corporationNumber])(
    'shows the required $label field',
    ({ label }) => {
      renderWithTheme(<OnboardingForm />);

      expect(screen.getByRole('textbox', { name: label })).toBeRequired();
    },
  );
});
