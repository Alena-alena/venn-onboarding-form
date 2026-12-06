# Venn onboarding form

A one-step onboarding form for Venn's front-end take-home: first name, last name, Canadian phone number and corporation number. Each field is checked on blur, the corporation number also with the API. Submit sends the form and shows a thank-you view, or the server's error.

**Live demo:** https://venn-onboarding-form-mu.vercel.app

## Run it

Needs Node 24 and pnpm, which Corepack installs.

```bash
corepack enable
pnpm install
cp .env.example .env
pnpm dev
```

Open http://localhost:5173. Valid corporation numbers: `123456789`, `826417395`; an invalid one: `111111111`. A Canadian phone number: `306 277 6103`.

`.env` holds the API address. Tests don't use it: they fake the API with MSW.

## Scripts

| Command             | What it does                              |
| ------------------- | ----------------------------------------- |
| `pnpm dev`          | Dev server                                |
| `pnpm test`         | Tests (`pnpm test:watch` to keep running) |
| `pnpm lint`         | ESLint                                    |
| `pnpm format:check` | Prettier (`pnpm format` to fix)           |
| `pnpm typecheck`    | TypeScript                                |
| `pnpm build`        | Production build into `dist/`             |

CI runs the tests, checks and build on every pull request and push to `main`.

## Structure

```
src/
  api/                   requests: timeout, response checks
  components/            form parts: text field, Submit button, error box
  config/                the checked API address
  constants/             texts the user sees, field limits
  features/onboarding/   the page, the form and its hooks
  schemas/               the form's Zod schema
  theme/                 Chakra UI theme from the design
  utils/phone.ts         phone formatting and the Canadian check
  test/                  test setup and API fakes
```

## Decisions

[DECISIONS.md](DECISIONS.md): the stack, the behaviour choices and where the real API differs from the task.

## What I'd do next

- **Test with real screen readers** (VoiceOver, NVDA).
- **Test the phone field on real phones:** on some keyboards one Backspace next to a bracket does nothing the first time.
- **Match the phone check with the API's:** the API rejects some new Canadian area codes (368, 742, 263) that the form accepts; its error shows above Submit for now.
- **Add the next onboarding steps** once they are defined.

## How it was built

With Claude Code as a pair programmer, hence the `Co-Authored-By` lines: I set the requirements and the plan, made the decisions and reviewed every commit. The requirements were checked against the real API, a clickable prototype was approved, and the form was built in small pull requests, each with its tests.
