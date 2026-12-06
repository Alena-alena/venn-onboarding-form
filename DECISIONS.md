# Decisions

The task description (the PDF) is the source of truth. Where it is silent, the choice is ours and marked as such.

## Tech stack

| #   | Decision                                              | Why                                                      | Instead of                    |
| --- | ----------------------------------------------------- | -------------------------------------------------------- | ----------------------------- |
| T1  | React 19, TypeScript in strict mode                   | Required (React, hooks) and preferred (TypeScript)       | JavaScript                    |
| T2  | Vite 8                                                | One browser-only page; the API allows cross-origin calls | Next.js                       |
| T3  | React Hook Form 7                                     | Checks on first blur, then on every change               | TanStack Form, Formik         |
| T4  | Zod 4 with `@hookform/resolvers`                      | One schema gives the rules and the form's type           | Yup                           |
| T5  | `libphonenumber-js`                                   | `+1` is shared by Canada and the US                      | A hand-written area code list |
| T6  | Native `fetch` in one module, wrapped in hooks        | Only two endpoints                                       | axios, TanStack Query         |
| T7  | Chakra UI 3, themed from the task's design            | Accessible form components and theme tokens              | Tailwind 4, CSS Modules       |
| T8  | Vitest, React Testing Library, user-event, MSW        | The task's preference; tests run the real request code   | Jest, mocking `fetch` by hand |
| T9  | ESLint (TypeScript, hooks, accessibility), Prettier   | Catches hook mistakes and missing labels                 | —                             |
| T10 | GitHub Actions: format, lint, types, tests, build     | Every pull request and push to `main` is verified        | —                             |
| T11 | pnpm 12 pinned in `package.json`, Node 24 in `.nvmrc` | Fast installs; rejects undeclared dependencies           | npm, yarn                     |
| T12 | Every text in `src/constants/texts.ts`                | One place to change wording                              | A translation library         |
| T13 | API address in `VITE_API_BASE_URL`, `.env.example`    | Can differ per environment                               | A hardcoded address           |

Details:

- **T3:** the corporation number's API answer lives in its own hook, not in React Hook Form's errors: the form's own validation would replace an error set with `setError`.
- **T5:** its minimal data (`libphonenumber-js/min`, about 33 kB gzipped) is enough to tell Canadian and US numbers apart.
- **T7:** theme values were measured in the task's design image. Two differ for accessibility: a black focus ring (the design shows none), and a `#8f8f8f` field border instead of `#d3d3d3`, which is only 1.5:1 on white.
- **T9:** TypeScript stays on 6.0 and ESLint on 9: the newest versions their plugins support.
- **T13:** `.env` is not committed, so a secret added later can't leak. Setup and CI copy `.env.example`. A missing or invalid address stops `pnpm dev` and `pnpm build`.

## Behaviour

"Spec" means the task description decides it. "Ours" means the task is silent and we chose.

| #   | Field              | Decision                                                                   | Source                  |
| --- | ------------------ | -------------------------------------------------------------------------- | ----------------------- |
| B1  | All                | Required; an empty field shows its message under it, on blur and on submit | Spec                    |
| B2  | Names              | Trimmed; only spaces counts as empty; no character rules                   | Ours                    |
| B3  | Names              | Over 50 characters: the text is kept and an error shows                    | Spec, keeping text ours |
| B4  | Phone              | Only real Canadian numbers; one message for any invalid number             | Spec, one message ours  |
| B5  | Phone              | Shown as `(306) 277-6103`, sent as `+13062776103`                          | Spec, display ours      |
| B6  | Phone              | `+1` is fixed text inside the field and can't be deleted                   | Spec, fixed text ours   |
| B7  | Corporation number | Digits only; not 9 digits shows an error with no API call                  | Spec, digits only ours  |
| B8  | Corporation number | Validity comes only from the API                                           | Spec                    |
| B9  | Corporation number | Checked with the API on blur, never while typing                           | Spec, reusing it ours   |
| B10 | Corporation number | Unreachable server: "Couldn't verify the number. Please try again."        | Ours                    |
| B11 | Submit             | Always clickable; checks every field; locked only while sending            | Spec, disabling ours    |
| B12 | Submit             | Sends the four fields; a 400 shows the server's message                    | Spec, red box ours      |
| B13 | Submit             | Success replaces the form with a thank-you view                            | Ours                    |
| B14 | Errors             | 12px dark red; one line reserved under each field                          | Ours                    |

Details:

- **B5:** the task's "no special characters" is applied to the number sent, not to the field: grouped digits are easier to check while typing. Backspace and Delete skip the formatting, and a paste in any format is reformatted.
- **B6:** a number typed or pasted with its country code (11 digits starting with `1`) loses that `1`.
- **B9:** Submit reuses the answer for an unchanged number and asks again only if the last check couldn't reach the server.
- **B11:** fields are read-only, not disabled, so they stay in the form's values and the tab order.
- **B13:** the design's "Step 1 of 5" is left out, because steps 2–5 don't exist; Venn confirmed it isn't required.
- **B14:** the design's 14px pure red fails the 4.5:1 contrast guideline.

## Where the real API differs from the task description

| Task description                                                        | Real behaviour                        | What the code does                                                            |
| ----------------------------------------------------------------------- | ------------------------------------- | ----------------------------------------------------------------------------- |
| An invalid corporation number returns `{"valid": false, "message": …}`  | Same body, with status **404**        | Reads the body for 200 and 404; anything else, or a missing body, is an error |
| A successful submit returns "just 200 status"                           | The body is plain text `OK`, not JSON | Treats status 200 as success and never parses the body                        |
| Design: "Invalid Corporation Number". API: "Invalid corporation number" | The two texts differ                  | Shows the design's text                                                       |
