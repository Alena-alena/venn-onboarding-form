# Decisions

The task description (the PDF) is the source of truth. Where it is silent, the choice is ours.

## Tech stack

| #   | Decision                                              | Why                                                                                      | Instead of                    |
| --- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------- | ----------------------------- |
| T1  | React 19, TypeScript in strict mode                   | Required (React, hooks) and preferred (TypeScript)                                       | JavaScript                    |
| T2  | Vite 8                                                | One browser-only page: no need for Next.js server rendering or routing                   | Next.js                       |
| T3  | React Hook Form 7                                     | Checks on first blur, then on every change, so an error clears as soon as it's fixed     | TanStack Form, Formik         |
| T4  | Zod 4 with `@hookform/resolvers`                      | One schema gives the rules and the form's type; it also checks the API's answers         | Yup                           |
| T5  | `libphonenumber-js`                                   | `+1` is shared by Canada and the US; its data stays current, a hand-written list doesn't | A hand-written area code list |
| T6  | Native `fetch` in one module, wrapped in hooks        | Only two endpoints                                                                       | axios, TanStack Query         |
| T7  | Chakra UI 3, themed from the task's design            | Fits the team's existing frontend stack; accessible form components and theme tokens     | Tailwind 4, CSS Modules       |
| T8  | Vitest, React Testing Library, user-event, MSW        | The task's preference; tests run the real request code and never reach the real API      | Jest, mocking `fetch` by hand |
| T9  | ESLint (TypeScript, hooks, accessibility), Prettier   | Catches hook mistakes and missing labels                                                 | —                             |
| T10 | GitHub Actions: format, lint, types, tests, build     | Every pull request and push to `main` is verified                                        | —                             |
| T11 | pnpm 12 pinned in `package.json`, Node 24 in `.nvmrc` | Fast installs; rejects undeclared dependencies                                           | npm, yarn                     |
| T12 | Every text in `src/constants/texts.ts`                | One place to change wording                                                              | A translation library         |
| T13 | API address in `.env`, copied from `.env.example`     | Can differ per environment; `.env` isn't committed, so a secret added later can't leak   | A hardcoded address           |

## Behaviour

| #   | Field              | The task says                                     | Our choice                                                                                   |
| --- | ------------------ | ------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| B1  | All                | Required; checked on blur; errors under the field | —                                                                                            |
| B2  | Names              | —                                                 | Trimmed; only spaces counts as empty; no character rules                                     |
| B3  | Names              | At most 50 characters                             | Longer text is kept and an error shows, instead of cutting it                                |
| B4  | Phone              | Only Canadian numbers                             | One message for any invalid number, including a US `+1` number                               |
| B5  | Phone              | Starts with `+1`; no special characters           | Shown as `(306) 277-6103` for easier reading; sent as `+13062776103`                         |
| B6  | Phone              | Starts with `+1`                                  | `+1` is fixed text in the field and can't be deleted                                         |
| B7  | Corporation number | 9 characters                                      | Digits only; a wrong length shows an error with no API call                                  |
| B8  | Corporation number | Checked with the API on blur                      | Never while typing; Submit reuses the last answer                                            |
| B9  | Corporation number | Invalid: the API's message                        | The design's "Invalid Corporation Number"                                                    |
| B10 | Corporation number | —                                                 | Unreachable server: "Couldn't verify the number. Please try again."                          |
| B11 | Submit             | Checks every field before sending                 | Always clickable; while sending the button is disabled and the fields read-only              |
| B12 | Submit             | A 400 returns a message                           | The message shows in a red box above Submit, and the input stays                             |
| B13 | Submit             | —                                                 | A thank-you view replaces the form; no "Step 1 of 5", since steps 2–5 don't exist            |
| B14 | Errors             | —                                                 | 12px dark red, not the design's 14px pure red, for 4.5:1 contrast; one line reserved         |
| B15 | Fields             | —                                                 | A black focus ring and a `#8f8f8f` border, darker than the design, so both meet 3:1 contrast |
