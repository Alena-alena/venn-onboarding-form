import { setupServer } from 'msw/node';

export const server = setupServer();

const unhandledRequests: string[] = [];

server.events.on('request:unhandled', ({ request }) => {
  unhandledRequests.push(`${request.method} ${request.url}`);
});

export function takeUnhandledRequests(): string[] {
  return unhandledRequests.splice(0);
}
