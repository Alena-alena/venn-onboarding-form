import { z } from 'zod';

const envSchema = z.object({
  // Paths start with /, so a trailing slash would make // and the API would answer 404.
  VITE_API_BASE_URL: z.httpUrl().transform((url) => url.replace(/\/+$/, '')),
});

export interface Config {
  apiBaseUrl: string;
}

export function readConfig(env: Record<string, unknown>): Config {
  const result = envSchema.safeParse(env);
  if (!result.success) {
    throw new Error(
      'VITE_API_BASE_URL is missing or invalid. Set it in .env.development or .env.production.',
    );
  }
  return { apiBaseUrl: result.data.VITE_API_BASE_URL };
}
