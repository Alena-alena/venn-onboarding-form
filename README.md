# Venn onboarding form

A one-step onboarding form built for Venn's front-end take-home task: first name, last name, Canadian phone number and corporation number.

> Status: the project setup, the API layer, the validation rules and the form are in. Each field is checked when it loses focus, and the corporation number is then checked with the API; submitting arrives in a later pull request.

## Stack

React 19, TypeScript in strict mode, Vite 8, pnpm. Chakra UI 3 for components, themed to match the task's design. ESLint and Prettier keep the code consistent. Tests run on Vitest with React Testing Library and MSW.

## Run it

Needs Node 24 (see `.nvmrc`) and pnpm, which Corepack installs at the version pinned in `package.json`.

```bash
corepack enable
pnpm install
cp .env.example .env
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

CI (GitHub Actions) runs format check, lint, typecheck, tests and build on every push to `main` and every pull request.

## Configuration

The API address comes from `VITE_API_BASE_URL` in `.env`, which is not committed. `.env.example` holds the address of the task's API. `src/config/readConfig.ts` checks the address: if it is missing or not an http(s) address, `pnpm dev` and `pnpm build` stop with an error. Tests ignore `.env` and use the fake address `https://api.test`.

## Tests

Vitest with React Testing Library in a jsdom environment. The API is faked with MSW at the network level, and a request without a fake is blocked and fails the test, so tests never reach the real API. Elements are found by role and label, the way a user finds them.

## Structure

```
src/
  main.tsx                 entry: font, React root
  App.tsx                  theme provider + page
  api/                     requests to the API: timeout, cancellation, response checks
  components/              reusable form parts: text field, Submit button, error box
  config/                  checked environment variables (API address)
  constants/copies.ts      every text the user sees: labels and errors
  theme/                   Chakra UI system: fonts, colours, sizes
  features/onboarding/     the onboarding page and its form
  schemas/                 the form's Zod schema: field rules and the type sent to the API
  utils/phone.ts           phone number helpers: format while typing, country code, Canadian check
  test/                    test setup: jest-dom, the fake API, the themed render helper
```

## Decisions

[DECISIONS.md](DECISIONS.md) lists the stack and behaviour choices with the reason for each, and the places where the real API differs from the task description.
