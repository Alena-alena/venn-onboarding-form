import { ChakraProvider } from '@chakra-ui/react';
import type { ReactNode } from 'react';

import { system } from './system';

/** The one place the theme is attached. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  return <ChakraProvider value={system}>{children}</ChakraProvider>;
}
