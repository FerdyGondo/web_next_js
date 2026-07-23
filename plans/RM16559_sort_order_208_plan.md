---
name: Redmine 16559 Sort Order
overview: Change the performer thumbnail sort order so that user type 208 uses the "member" ordering (Paid Chat first) instead of the "guest" ordering (Free Chat first), by updating two conditions in `sortOnlinePerformer.ts`.
todos:
  - id: change-step1
    content: Add user_type 208 to the Step 1 freechat pre-sort condition (line 43-47) in sortOnlinePerformer.ts
    status: completed
  - id: change-step3
    content: Remove user_type 208 from the Step 3 freechat override condition (line 76-79) in sortOnlinePerformer.ts
    status: completed
  - id: lint-check
    content: Run lint/type check on the modified file to verify no errors introduced
    status: completed
isProject: false
---

# Redmine #16559 - Change Thumbnail Order for 208 User

## Ticket Summary

- **Tracker:** Redmine | **ID:** #16559
- **Subject:** [VW][MOBILE] Change Thumbnail Order on Mobile Home for 208 User
- **Status:** Dev | **Priority:** Normal | **Assigned to:** Celeste Sabado

Currently, user type 208 sees Free Chat thumbnails first (same as guests). The ticket requests reversing this so 208 sees Paid Chat first (same as 205, 206, admins).

## How the Sort Works

[src/app/lib/sortOnlinePerformer.ts](src/app/lib/sortOnlinePerformer.ts) applies 4 sequential stable sorts (last sort wins as primary key):

```mermaid
flowchart TD
    Step1["Step 1: Freechat pre-sort (205, 206, admins)"]
    Step2["Step 2: Session-type sort (member vs guest ordering)"]
    Step3["Step 3: Freechat override (208, guests)"]
    Step4["Step 4: Site ID sort (JP before EN)"]
    Step1 --> Step2 --> Step3 --> Step4
```

- **Step 1 (lines 43-57):** Freechat pre-sort for 205, 206, admins (>=215)
- **Step 2 (lines 60-73):** Session-type sort -- `memberOrderingSessionType` (Paid Chat first) for logged-in, `guestOrderingSessionType` (Free Chat first) for guests
- **Step 3 (lines 76-89):** Freechat override for **208 and guests** -- this re-sorts freechat above paid chat, making Free Chat appear first
- **Step 4 (lines 91-96):** Site ID sort (JP before EN/SL) for everyone

**The problem:** Step 3 runs after Step 2 for user type 208, overriding the member ordering and pushing Free Chat first.

## Required Changes

Only one file changes: [src/app/lib/sortOnlinePerformer.ts](src/app/lib/sortOnlinePerformer.ts)

### Change 1: Add 208 to the Step 1 freechat pre-sort condition (lines 43-47)

Add `(loginUser?.user_type as number) === 208` so 208 users get the same freechat pre-sort as 205/206/admins:

```diff
  if (
    (loginUser?.user_type as number) === 205 ||
    (loginUser?.user_type as number) === 206 ||
+   (loginUser?.user_type as number) === 208 ||
    (loginUser?.user_type as number) >= 215
  ) {
```

### Change 2: Remove 208 from the Step 3 freechat override condition (lines 76-79)

Remove the 208 check so only guests trigger the Free Chat override:

```diff
  if (
-   (loginUser?.user_type as number) === 208 ||
    Object.keys(loginUser).length === 0
  ) {
```

### Result

After these two changes:

- **208 users** follow the same sort path as 205/206/admins: Step 1 (freechat pre-sort) -> Step 2 (`memberOrderingSessionType` = Paid Chat first) -> Step 4 (JP before EN)
- **Guests** are unchanged: Step 2 (`guestOrderingSessionType`) -> Step 3 (Free Chat override) -> Step 4 (JP before EN)

Sort order summary:

- **Logged-in (205, 206, 208, admins):** JP Paid Chat > JP Free Chat > JP Stand By > JP 2Shot > EN/SL Paid Chat > EN/SL Free Chat > EN/SL Stand By > EN/SL 2Shot
- **Guest (non-logged-in):** JP Free Chat > JP Stand By > JP Paid Chat > JP 2Shot > EN/SL Free Chat > EN/SL Stand By > EN/SL Paid Chat > EN/SL 2Shot

## Validation Strategy

- Run linter/TypeScript check on the modified file
- Manual testing: log in as a 208 user on mobile home and confirm Paid Chat thumbnails appear before Free Chat
- Manual testing: visit the home page as a guest and confirm Free Chat thumbnails still appear first
