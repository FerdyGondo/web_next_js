---
name: Prevent Double Submit
overview: Harden login submit behavior by guarding re-entrancy and ensuring the submit button reliably re-enables after async completion.
todos: []
---

# Prevent Double Submit

## Scope

- Update the login submit flow in [`src/app/components/login/loginForm.tsx`](/Users/hijichi/Project/vchat/vchat_web_nextjs/src/app/components/login/loginForm.tsx) to prevent double-click submissions and re-enable the submit button after the async call finishes.

## Approach

- Use `isSubmitting` to early-return on re-entry and wrap the async login flow with `try/finally` so the submit button always re-enables, even on early returns or errors.
- Keep the screen-name picker submit unchanged per your selection.

## Steps

1. Refactor `onSubmit` to set `isSubmitting` at the start, return early if already submitting, and move re-enable into a `finally` block.
2. Ensure the login submit button stays `disabled={isSubmitting}`.
3. Run lint check for [`src/app/components/login/loginForm.tsx`](/Users/hijichi/Project/vchat/vchat_web_nextjs/src/app/components/login/loginForm.tsx) after edits.

## Implementation Todos

- `refactor-login-submit`: Guard re-entry and add `try/finally` in `onSubmit`.
- `verify-button-state`: Confirm login submit button uses `disabled={isSubmitting}`.
- `lint-login-form`: Run lint check on the edited file.
