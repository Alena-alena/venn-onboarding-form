import { z } from 'zod';

const envSchema = z.object({
  VITE_API_BASE_URL: z
    .httpUrl({ error: 'must be an http or https address' })
    .refine((url) => {
      // Zod runs this even when the address check above failed, so it must not throw.
      const parsed = URL.parse(url);
      return !parsed || (!parsed.search && !parsed.hash);
    }, 'must not contain ? or #')
    // Paths are joined as `${apiBaseUrl}/path`, so a trailing slash would double up.
    .transform((url) => url.replace(/\/+$/, '')),
});

export interface Config {
  apiBaseUrl: string;
}

/**
 * Checks the environment variables. Throws a message that says how to fix them.
 * Also runs in vite.config.ts, so a bad value stops `pnpm dev` and `pnpm build` at once.
 */
export function readConfig(env: Record<string, unknown>): Config {
  const result = envSchema.safeParse(env);
  if (!result.success) {
    throw new Error(
      `Invalid configuration. Set VITE_API_BASE_URL in .env (copy .env.example), then restart the dev server or rebuild.\n${z.prettifyError(result.error)}`,
    );
  }
  return { apiBaseUrl: result.data.VITE_API_BASE_URL };
}
