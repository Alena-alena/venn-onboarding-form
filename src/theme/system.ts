import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';

const fontFamily = '"DM Sans Variable", system-ui, -apple-system, "Segoe UI", sans-serif';

/**
 * Chakra's default theme with the values measured from the task's design on top
 * (the design image in the PDF is drawn at 4x). Components use these tokens, never raw values.
 */
const config = defineConfig({
  globalCss: {
    // Also on html, so the page colour shows when the browser overscrolls.
    html: {
      bg: 'brand.page',
    },
    body: {
      bg: 'brand.page',
      color: 'brand.ink',
    },
  },
  theme: {
    tokens: {
      fonts: {
        heading: { value: fontFamily },
        body: { value: fontFamily },
      },
      colors: {
        brand: {
          page: { value: '#f8f8f8' },
          surface: { value: '#ffffff' },
          ink: { value: '#000000' },
          cardLine: { value: '#e0e0e0' },
        },
      },
      fontSizes: {
        title: { value: '28px' },
      },
      lineHeights: {
        title: { value: '1.2' },
      },
      radii: {
        card: { value: '20px' },
      },
      sizes: {
        card: { value: '600px' },
      },
    },
  },
});

export const system = createSystem(defaultConfig, config);
