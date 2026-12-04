import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';

const fontFamily = '"DM Sans Variable", system-ui, -apple-system, "Segoe UI", sans-serif';

const config = defineConfig({
  theme: {
    tokens: {
      fonts: {
        heading: { value: fontFamily },
        body: { value: fontFamily },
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
    semanticTokens: {
      colors: {
        bg: {
          DEFAULT: { value: '#f8f8f8' },
          panel: { value: '#ffffff' },
          inverted: { value: '#000000' },
          error: { value: '#fdecea' },
        },
        fg: {
          DEFAULT: { value: '#000000' },
          inverted: { value: '#ffffff' },
          muted: { value: '#5c5c5c' },
          error: { value: '#b42318' },
        },
        border: {
          DEFAULT: { value: '#d3d3d3' },
          muted: { value: '#e0e0e0' },
          error: { value: '#b42318' },
        },
        gray: {
          focusRing: { value: '#1f4fd8' },
        },
      },
    },
  },
});

export const system = createSystem(defaultConfig, config);
