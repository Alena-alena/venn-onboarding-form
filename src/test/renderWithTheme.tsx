import { render } from '@testing-library/react';
import type { ReactElement } from 'react';

import { ThemeProvider } from '../theme/ThemeProvider';

export const renderWithTheme = (ui: ReactElement) => render(ui, { wrapper: ThemeProvider });
