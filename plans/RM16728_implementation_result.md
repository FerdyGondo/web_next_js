---
name: RM-16728 implementation result
overview: Production error hardening for member flows and middleware RSC header mitigation, with lint/build validation.
todos: []
isProject: false
---

# RM-16728 Implementation Result

## Ticket

- Redmine: `#16728`
- Subject: `Fix latest errors from DX mobile, WL production servers`
- Scope: app-side fixes only (including middleware mitigation)

## Implemented Changes

1. `userModel` null guard for `getUserInfo`

- File: [src/app/model/userModel.ts](src/app/model/userModel.ts)
- Change: Guard against null/undefined/non-object user before `Object.keys(user)`.
- Outcome: prevents `TypeError: Cannot convert undefined or null to object`.

1. `promoCodeModel` guard for missing `master_user_id`

- File: [src/app/model/promoCodeModel.ts](src/app/model/promoCodeModel.ts)
- Change: Early return with `{ promo_code: "error" }` when `loginUser?.master_user_id` is missing.
- Outcome: prevents `Cannot read properties of undefined (reading 'master_user_id')`.

1. Page-level user presence guards

- Files:
  - [src/app/[locale]/member/pointsRewards/page.tsx](src/app/[locale]/member/pointsRewards/page.tsx)
  - [src/app/[locale]/member/purchasePoints/page.tsx](src/app/[locale]/member/purchasePoints/page.tsx)
- Change: Redirect to login when required user fields are missing before downstream logic.
- Outcome: avoids crash paths when cache/DB user is absent.

1. Middleware mitigation for router-state parse risk

- File: [src/middleware.ts](src/middleware.ts)
- Change: Detect RSC/navigation requests (`RSC`, `Next-Router-State-Tree`, `_rsc`) and skip custom response header injection for those requests.
- Outcome: reduces risk of `The router state header was sent but could not be parsed` while preserving existing behavior for normal document requests.

## Validation

- Ran:
  - `npx eslint src/app/model/userModel.ts src/app/model/promoCodeModel.ts src/app/[locale]/member/pointsRewards/page.tsx src/app/[locale]/member/purchasePoints/page.tsx src/middleware.ts`
  - `npm run build`
- Result:
  - ESLint passed for all changed files.
  - Production build passed.
  - One unrelated pre-existing warning remained in `src/app/[locale]/preview/[performerName]/previewContent.tsx` (`react-hooks/exhaustive-deps`).

## Notes

- This document records the implementation outcome.
- Original planning document remains unchanged at:
  - `.cursor/plans/implement_rm-16728_d1c99415.plan.md`
