import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

import { readConfig } from './src/config/readConfig.ts';

export default defineConfig(({ mode }) => {
  // Stops dev and build at once on a missing or wrong address.
  if (mode !== 'test') readConfig(loadEnv(mode, process.cwd(), 'VITE_'));

  return {
    plugins: [react()],
    // Chakra and React alone are over Vite's 500 kB default (DECISIONS T7).
    build: { chunkSizeWarningLimit: 800 },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      restoreMocks: true,
      // A fake host answered by MSW, so tests never use the address from the .env files.
      env: { VITE_API_BASE_URL: 'https://api.test' },
    },
  };
});
