import { z } from 'zod';

const envSchema = z.object({
  VITE_API_BASE_URL: z.httpUrl(),
});

export interface Config {
  apiBaseUrl: string;
}

export function readConfig(env: Record<string, unknown>): Config {
  const result = envSchema.safeParse(env);
  if (!result.success) {
    throw new Error('VITE_API_BASE_URL is missing or invalid. Copy .env.example to .env.');
  }
  return { apiBaseUrl: result.data.VITE_API_BASE_URL };
}
