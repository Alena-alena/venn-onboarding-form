import { setupServer } from 'msw/node';

/**
 * The fake API for tests. It starts with no handlers: each test adds the answers it needs
 * with `server.use(...)`. A request without a handler is blocked, so tests never reach
 * the real API, and it fails the test that made it (see `setup.ts`).
 */
export const server = setupServer();

const unhandledRequests: string[] = [];

server.events.on('request:unhandled', ({ request }) => {
  unhandledRequests.push(`${request.method} ${request.url}`);
});

/** Returns the requests that had no handler since the last call, and forgets them. */
export function takeUnhandledRequests(): string[] {
  return unhandledRequests.splice(0);
}
