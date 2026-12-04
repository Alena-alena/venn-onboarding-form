import '@testing-library/jest-dom/vitest';

import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, expect } from 'vitest';

import { server, takeUnhandledRequests } from './server';

const failOnUnhandledRequests = () => {
  expect(takeUnhandledRequests(), 'requests without an MSW handler').toEqual([]);
};

beforeAll(() => {
  // 'error' makes the request fail like a network error instead of going to the real server.
  server.listen({ onUnhandledFrame: 'error' });
});

afterEach(() => {
  // Vitest's globals are off, so React Testing Library can't clean up by itself.
  cleanup();
  server.resetHandlers();
  // Fails the test even if the app caught the network error.
  failOnUnhandledRequests();
});

afterAll(() => {
  try {
    // A request still in flight when its test ended shows up in the next test, or here.
    failOnUnhandledRequests();
  } finally {
    server.close();
  }
});
