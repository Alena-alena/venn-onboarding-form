import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';

const fontFamily = '"DM Sans Variable", system-ui, -apple-system, "Segoe UI", sans-serif';

const config = defineConfig({
  globalCss: {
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
          fieldLine: { value: '#d3d3d3' },
          placeholder: { value: '#767676' },
          muted: { value: '#5c5c5c' },
          error: { value: '#d92d20' },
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
        field: { value: '12px' },
      },
      sizes: {
        card: { value: '600px' },
        control: { value: '52px' },
      },
    },
  },
});

export const system = createSystem(defaultConfig, config);
