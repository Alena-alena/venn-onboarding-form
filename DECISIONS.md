# Decisions

The choices made for this project and the reason for each. The task description (the PDF) is the source of truth. Where it is silent, the decision is ours and is marked as such.

Status as of 5 Dec 2026: the form is complete. It checks every field on blur, including the corporation number's API check, checks everything again on submit, sends the form and shows a thank-you view.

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

- **T2:** Next.js would bring server rendering and routing that one form doesn't use.
- **T3:** `onTouched` mode gives "validation on blur" from the task and clears an error as soon as it is fixed. TanStack Form has async validation built in but needs more code per field; Formik is rarely updated.
- **T3:** the corporation number's API check runs on blur only, not on every change (B9). Its answer lives in its own hook, not in React Hook Form's errors: the form's own validation on blur and on submit replaces an error set with `setError`, so a known invalid number would lose its message. The hook also holds "Checking…" and the request that Submit reuses.
- **T4:** the same Zod schemas check the API's responses. Yup infers weaker types.
- **T5:** the library's data stays current, while a hand-written list goes stale. Its minimal data (`libphonenumber-js/min`) tells the Canadian and US test numbers apart: about 33 kB gzipped, against 55 kB with the full data.
- **T6:** the one module handles status codes, response shape and a timeout. axios or TanStack Query would add more than two calls need.
- **T7:** the task encourages design systems and UI components. Chakra's field components connect labels and error text for assistive technology. Tailwind or CSS Modules are lighter, but those components would be built by hand.
- **T7:** the theme lives in `src/theme/system.ts`. Its values (DM Sans, 20px card corners, 12px field corners, 52px fields, colours) were measured in the task's design image, drawn at 4x. Colours are set on Chakra's own semantic tokens (`bg`, `fg`, `border`), which its components already use, so components need almost no colour props. Token names are not type-checked (Chakra's type generation is not set up), so the page is checked in the browser.
- **T7:** the focus ring is black, like the design's text and button; the design doesn't show one, and Chakra's default light grey is too faint to see. The field border is `#8f8f8f` instead of the design's `#d3d3d3`, which is only 1.5:1 on white: a field's outline needs 3:1.
- **T7:** the built script is about 205 kB gzipped, almost all of it libraries. `vite.config.ts` splits it into four chunks: the app (about 4 kB gzipped), React, Chakra and the other libraries (about 65–68 kB each). A release that changes only the app leaves the library chunks cached, and no chunk is over Vite's 500 kB warning. Chakra's component styles are only about 30 kB gzipped, so making the bundle smaller would mean a lighter UI library, not hand-picking styles.
- **T8:** MSW fakes the API at the network level. A request that no test has faked fails the test, so tests cannot reach the real API. Tests find fields by label and role, not by test IDs.
- **T9:** TypeScript is pinned to 6.0, the newest version the ESLint TypeScript plugin supports. ESLint stays on 9 because `eslint-plugin-jsx-a11y` does not support ESLint 10 yet; pnpm prints a deprecation warning for it on install.
- **T10:** actions are pinned to major versions. A newer push to a pull request cancels the older run; runs on `main` always finish.
- **T12:** the form has one language, so no translation library. No text is repeated in components or tests.
- **T11:** setup is `corepack enable`.
- **T13:** `.env` is not committed, the usual safe default, so a secret added later can't leak. `.env.example` is committed with the task's public QA API address; setup and CI copy it to `.env`. One file is enough: Vite reads it in every mode, and the project has no separate environments. The address is checked with Zod when `pnpm dev` or `pnpm build` starts, so a missing value fails at once.

## Behaviour

"Spec" means the task description decides it. "Ours" means the task is silent and we chose.

| #   | Field              | Decision                                                                   | Source                  |
| --- | ------------------ | -------------------------------------------------------------------------- | ----------------------- |
| B1  | All                | Required; an empty field shows its message under it, on blur and on submit | Spec                    |
| B2  | Names              | Trimmed; only spaces counts as empty                                       | Ours                    |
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

- **B2:** "Please enter your first name" for an empty name. No character rules.
- **B3:** "First name cannot exceed 50 characters" shows on blur, instead of cutting the text.
- **B4:** a US `+1` number is rejected. A number of the wrong length belongs to no country, so it gets the same "Please enter a valid Canadian phone number", with no separate length rule.
- **B5:** brackets, a space and a dash are added while typing, anything else is ignored, and the field holds at most 10 digits: a digit typed into a full number pushes the last one out. The caret stays after the digit just typed, and Backspace and Delete skip the formatting, so they always remove a digit. A paste in any format is reformatted. The form keeps only the digits, and the schema accepts only 10, so no special characters can be sent. The task's rule could also be read as applying to the text in the field; we apply it to the number sent, because grouped digits are easier to read and check while typing.
- **B6:** the design shows `+1` as part of the value; here it can't be selected or deleted, so a number without `+1` is impossible and needs no rule. A number typed, pasted or auto-filled with its country code (11 digits starting with `1`) loses that `1`. Screen readers hear it with the label: "Phone Number +1".
- **B8:** the task's list of valid numbers appears only in tests and the README. An invalid number shows the design's "Invalid Corporation Number" under the field.
- **B9:** the API check runs only after the 9-digit check passes. Submit reuses the answer for an unchanged number and repeats the check only if the last one could not reach the server.
- **B11:** while sending, the button is disabled and the fields are read-only, so the number can't change while its check or the request is on its way. Read-only, not disabled, keeps the fields in the form's values and in the tab order.
- **B12:** the request is `POST /profile-details` with `firstName`, `lastName`, `corporationNumber`, `phone`. The server's message shows in a red box above the Submit button, and the user's input stays.
- **B13:** the design's "Step 1 of 5" label is left out, because steps 2–5 don't exist. Venn confirmed the label is not required.
- **B14:** the design uses 14px pure red. The darker red meets the 4.5:1 contrast guideline and is also used for the server error box. With a line reserved, a one-line error doesn't move the form.

## Where the real API differs from the task description

| Task description                                                        | Real behaviour                        | What the code does                                                            |
| ----------------------------------------------------------------------- | ------------------------------------- | ----------------------------------------------------------------------------- |
| An invalid corporation number returns `{"valid": false, "message": …}`  | Same body, with status **404**        | Reads the body for 200 and 404; anything else, or a missing body, is an error |
| A successful submit returns "just 200 status"                           | The body is plain text `OK`, not JSON | Treats status 200 as success and never parses the body                        |
| Design: "Invalid Corporation Number". API: "Invalid corporation number" | The two texts differ                  | Shows the design's text                                                       |
