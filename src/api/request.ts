import type { z } from 'zod';

import { config } from '../config/config';

/** The call failed: no answer, a timeout, or an answer we don't understand. */
export class ApiError extends Error {
  override readonly name = 'ApiError';
}

export interface RequestOptions {
  method?: 'GET' | 'POST';
  body?: Record<string, unknown>;
  signal?: AbortSignal;
  timeoutMs?: number;
}

export async function request(path: string, options: RequestOptions = {}) {
  const { method = 'GET', body, signal, timeoutMs = 15_000 } = options;

  const signalWithTimeout = signal
    ? AbortSignal.any([signal, AbortSignal.timeout(timeoutMs)])
    : AbortSignal.timeout(timeoutMs);

  const fetchOptions: RequestInit = {
    method,
    signal: signalWithTimeout,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  };

  try {
    const response = await fetch(`${config.apiBaseUrl}${path}`, fetchOptions);
    const text = await response.text();
    return { status: response.status, text };
  } catch (error) {
    // Cancelled by the caller: rethrow its reason, so a stale request isn't shown as a failure.
    if (signal?.aborted) throw signal.reason;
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
