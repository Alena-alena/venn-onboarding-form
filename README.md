# Venn onboarding form

A one-step onboarding form built for Venn's front-end take-home task: first name, last name, Canadian phone number and corporation number.

> Status: basic setup. The page shows only its heading. Everything else arrives in the next commits and pull requests.

## Stack

React 19, TypeScript in strict mode, Vite 8, pnpm. ESLint and Prettier keep the code consistent. Tests run on Vitest with React Testing Library and MSW.

## Run it

Needs Node 24 (see `.nvmrc`) and pnpm, which Corepack installs at the version pinned in `package.json`.

```bash
corepack enable
pnpm install
pnpm dev
```

Then open http://localhost:5173.

## Scripts

| Command             | What it does                                       |
| ------------------- | -------------------------------------------------- |
| `pnpm dev`          | Starts the dev server                              |
| `pnpm test`         | Runs the tests once (`pnpm test:watch` to keep on) |
| `pnpm lint`         | ESLint: TypeScript, React hooks, accessibility     |
| `pnpm format:check` | Prettier check (`pnpm format` to fix)              |
| `pnpm typecheck`    | TypeScript in strict mode                          |
| `pnpm build`        | Typecheck and production build into `dist/`        |
| `pnpm preview`      | Serves the production build locally                |

## Tests

Vitest with React Testing Library in a jsdom environment. The API is faked with MSW at the network level, and a request without a fake is blocked and fails the test, so tests never reach the real API. Elements are found by role and label, the way a user finds them.
