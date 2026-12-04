import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

import { readConfig } from './src/config/readConfig.ts';

export default defineConfig(({ mode }) => {
  // Fails dev and build early on a bad address. Tests set their own address below.
  if (mode !== 'test') readConfig(loadEnv(mode, process.cwd(), 'VITE_'));

  return {
    plugins: [react()],
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      restoreMocks: true,
      // A fake host answered by MSW, so tests never use the address from .env.
      env: { VITE_API_BASE_URL: 'https://api.test' },
    },
  };
});
