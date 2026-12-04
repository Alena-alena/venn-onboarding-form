import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

import { readConfig } from './src/config/readConfig';

export default defineConfig(({ mode }) => {
  // Stops `pnpm dev` and `pnpm build` with a clear message instead of a blank page later.
  // Tests skip it: they set their own address below.
  if (mode !== 'test') readConfig(loadEnv(mode, process.cwd(), 'VITE_'));

  return {
    plugins: [react()],
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      restoreMocks: true,
      // Tests never use the address from .env: the fake API answers on this host instead.
      env: { VITE_API_BASE_URL: 'https://api.test' },
    },
  };
});
