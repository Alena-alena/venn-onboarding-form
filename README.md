# Venn onboarding form

A one-step onboarding form built for Venn's front-end take-home task: first name, last name, Canadian phone number and corporation number.

**Live demo:** https://venn-onboarding-form-mu.vercel.app

The form is complete. Each field is checked when it loses focus, and the corporation number is then checked with the API. Submit checks everything again, sends the form and shows a thank-you message, or the server's error above the button.

Worth a look:

- **One setup step:** copy `.env.example` to `.env`, and `pnpm dev` runs it against the task's public QA API (see [Run it](#run-it)).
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

The API address comes from `VITE_API_BASE_URL` in `.env`, which Vite reads for `pnpm dev`, `pnpm build` and `pnpm preview`. `.env` is not committed, so a real secret added later can't leak; `.env.example` holds the task's public QA API address to copy from. CI copies it the same way. `src/config/readConfig.ts` checks the address: if it is missing or not an http(s) address, `pnpm dev` and `pnpm build` stop with an error. Tests ignore `.env` and use the fake address `https://api.test`.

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
  constants/               every text the user sees (texts.ts) and the field limits (limits.ts)
  theme/                   Chakra UI system: fonts, colours, sizes
  features/onboarding/     the onboarding page and its form; hooks/ holds its form, check and submit logic
  schemas/                 the form's Zod schema: field rules and the type sent to the API
  utils/phone.ts           phone number helpers: format while typing, country code, Canadian check
  test/                    test setup: jest-dom, the fake API, the themed render helper
```

## Decisions

[DECISIONS.md](DECISIONS.md) lists the stack and behaviour choices with the reason for each, and the places where the real API differs from the task description.

## What I'd do next

- **Check with real screen readers.** Each field's error and "Checking…" are read from one live region under the field. Only VoiceOver or NVDA can show how it sounds.
- **Try the phone field on real phones.** On some phone keyboards, one Backspace next to a bracket does nothing the first time.
- **Match the phone check with the API's.** The form accepts any number its phone data marks as Canadian, but the task's API rejects some newer area codes, such as 368, 742 and 263. For now the API's "Invalid phone number" shows above Submit; the two checks should follow the same rules, or the server's message should point at the phone field.
- **Add the next onboarding steps** once they are defined. The thank-you view is where they would start.

## How it was built

Built with Claude Code as a pair programmer: I set the requirements and the plan, made the decisions and reviewed every commit. That is why the commits carry a `Co-Authored-By` line.

1. **Requirements.** Every rule in the task description was listed with an ID, and the real API was called to see how it answers; it differs from the description in three places (see DECISIONS.md). Open questions were answered before any code.
2. **Stack.** Each tool was compared with its alternatives and approved with a reason (DECISIONS.md, T1–T13).
3. **Prototype.** A clickable prototype of every state (empty, errors, checking, sending, success, server error) was approved before the build.
4. **Plan.** Small pull requests, each with the tests it adds: setup, API layer, validation rules, UI components, form, submit flow.
5. **Build.** One small commit at a time, reviewed by Claude against the requirements, then by me, then the whole pull request again on GitHub. New behaviour came with its test, and each new rule was checked by removing its code and seeing the test fail.
6. **Outside review.** A separate AI agent reviewed the finished repository. Its findings were fixed or answered: read-only fields while sending, unused cancel code removed, shorter DECISIONS.md.
