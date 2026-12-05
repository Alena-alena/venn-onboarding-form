import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

import { readConfig } from './src/config/readConfig.ts';

export default defineConfig(({ mode }) => {
  // Stops dev and build at once on a missing or wrong address.
  if (mode !== 'test') readConfig(loadEnv(mode, process.cwd(), 'VITE_'));

  return {
    plugins: [react()],
    build: {
      rolldownOptions: {
        output: {
          // Libraries change less often than the app, so they stay cached between releases (DECISIONS T7).
          codeSplitting: {
            groups: [
              { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
              {
                name: 'chakra',
                test: /node_modules[\\/](@chakra-ui|@ark-ui|@zag-js|@emotion|@pandacss)[\\/]/,
              },
              { name: 'vendor', test: /node_modules/ },
            ],
          },
        },
      },
    },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      restoreMocks: true,
      // A fake host answered by MSW, so tests never use the address from .env.
      env: { VITE_API_BASE_URL: 'https://api.test' },
    },
  };
});
