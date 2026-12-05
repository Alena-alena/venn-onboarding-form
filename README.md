# Venn onboarding form

A one-step onboarding form built for Venn's front-end take-home task: first name, last name, Canadian phone number and corporation number.

The form is complete. Each field is checked when it loses focus, and the corporation number is then checked with the API. Submit checks everything again, sends the form and shows a thank-you message, or the server's error above the button.

Worth a look:

- **No setup step:** after `pnpm install`, `pnpm dev` runs it against the task's public QA API (see [Run it](#run-it)).
- **Tests drive the UI like a user:** fields found by label and role, the API faked at the network level with MSW. They cover the races: a late answer, a double click, a check still on its way at submit.
- **How it was built:** with an AI pair programmer, in planned steps; see [How it was built](#how-it-was-built).
- **Decisions written down:** [DECISIONS.md](DECISIONS.md) gives the reason for each choice, and where the real API differs from the task description.

To try it: a valid corporation number is `123456789` or `826417395`, an invalid one is `111111111`. A Canadian phone number is `306 277 6103`.

## Stack

React 19, TypeScript in strict mode, Vite 8, pnpm. Chakra UI 3 for components, themed to match the task's design. ESLint and Prettier keep the code consistent. Tests run on Vitest with React Testing Library and MSW.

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

CI (GitHub Actions) runs format check, lint, typecheck, tests and build on every push to `main` and every pull request.

## Configuration

The API address comes from `VITE_API_BASE_URL` in `.env.development` (for `pnpm dev`) and `.env.production` (for `pnpm build`). Both are committed because the address is the task's public QA API, not a secret. A `.env.development.local` or `.env.production.local` file, which is not committed, overrides it. `src/config/readConfig.ts` checks the address: if it is missing or not an http(s) address, `pnpm dev` and `pnpm build` stop with an error. Tests ignore these files and use the fake address `https://api.test`.

## Tests

Vitest with React Testing Library in a jsdom environment. The API is faked with MSW at the network level, and a request without a fake is blocked and fails the test, so tests never reach the real API. Elements are found by role and label, the way a user finds them.

## Structure

```
src/
  main.tsx                 entry: font, React root
  App.tsx                  theme provider + page
  api/                     requests to the API: timeout, response checks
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

## How it was built

Built with Claude Code as a pair programmer: I set the requirements and the plan, made the decisions and reviewed every commit. That is why the commits carry a `Co-Authored-By` line.

1. **Requirements.** Every rule in the task description was listed with an ID, and the real API was called to see how it answers; it differs from the description in three places (see DECISIONS.md). Open questions were answered before any code.
2. **Stack.** Each tool was compared with its alternatives and approved with a reason (DECISIONS.md, T1–T13).
3. **Prototype.** A clickable prototype of every state (empty, errors, checking, sending, success, server error) was approved before the build.
4. **Plan.** Seven small pull requests, each with the tests it adds: setup, API layer, validation rules, UI components, form, submit flow, polish.
5. **Build.** One small commit at a time, reviewed by Claude against the requirements, then by me, then the whole pull request again on GitHub. New behaviour came with its test, and a test counted only if it failed once its code was removed.
6. **Outside review.** A separate AI agent reviewed the finished repository. Its findings were fixed or answered: no setup step, read-only fields while sending, unused cancel code removed, shorter DECISIONS.md.
