import type { z } from 'zod';

import { config } from '../config/config';

export class ApiError extends Error {
  override readonly name = 'ApiError';
}

export interface RequestOptions {
  method?: 'GET' | 'POST';
  body?: Record<string, unknown>;
  timeoutMs?: number;
}

export async function request(path: string, options: RequestOptions = {}) {
  const { method = 'GET', body, timeoutMs = 15_000 } = options;

  const fetchOptions: RequestInit = {
    method,
    signal: AbortSignal.timeout(timeoutMs),
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  };

  try {
    const response = await fetch(`${config.apiBaseUrl}${path}`, fetchOptions);
    const text = await response.text();
    return { status: response.status, text };
  } catch (error) {
    throw new ApiError('The request failed', { cause: error });
  }
}

export function parseJson<T>(text: string, schema: z.ZodType<T>): T {
  try {
    return schema.parse(JSON.parse(text));
  } catch (error) {
    throw new ApiError('Unexpected answer from the server', { cause: error });
  }
}
