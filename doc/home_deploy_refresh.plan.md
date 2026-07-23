---
name: Home deploy refresh
overview: "Implement Redmine #16871 on the home page only: detect when a new Next.js build is deployed while the user still has an old client bundle loaded, and show a non-dismissible reload prompt (per the referenced dev.to pattern)."
todos:
  - id: webpack-build-id
    content: Add webpack DefinePlugin in next.config.js to expose process.env.BUILD_ID
    status: completed
  - id: api-build-id
    content: Create GET /api/build-id route returning current server buildId with no-store cache
    status: completed
  - id: deploy-refresh-component
    content: Add home/deployRefresh.tsx with 30s polling and non-closable reload modal
    status: completed
  - id: wire-home-translations
    content: Mount DeployRefresh in home.tsx and add deployRefresh keys to all 6 message files
    status: completed
  - id: verify-build
    content: Run eslint on touched files and npm run build
    status: completed
isProject: false
---

# Home page deploy refresh (#16871)

## Ticket summary

| Field         | Value                                                                                                                                                 |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **ID**        | [#16871](https://redmine.vc/issues/16871)                                                                                                             |
| **Title**     | Next.js new build release to warn user to update                                                                                                      |
| **Status**    | New                                                                                                                                                   |
| **Reference** | [Prompting Users to Reload Your Next.js App After an Update](https://dev.to/walrusai/prompting-users-to-reload-your-next-js-app-after-an-update-2jpf) |

**Problem:** After a deploy, users who already loaded the SPA keep running the old JS bundles until they hard-reload. That can cause stale UI, broken API assumptions, or mismatched server/client behavior.

**Requested solution:** Poll the server for the current build ID, compare it to the build ID baked into the client bundle at compile time, and force a reload prompt when they differ.

**Scope constraint (your request):** Wire the polling UI only on the home page ([`src/app/[locale]/home/home.tsx`](src/app/[locale]/home/home.tsx)). Shared infra (`next.config.js`, API route) is still required and is not home-specific.

```mermaid
sequenceDiagram
  participant User
  participant HomeClient as Home_DeployRefresh
  participant Bundle as Client_bundle_BUILD_ID
  participant API as GET_api_build_id

  User->>HomeClient: Lands on /home
  HomeClient->>Bundle: Read process.env.BUILD_ID
  loop Every 30s while on home
    HomeClient->>API: fetch buildId
    API-->>HomeClient: latest buildId
    alt buildId differs from bundle
      HomeClient->>User: Non-closable reload modal
      User->>HomeClient: Click reload
      HomeClient->>User: window.location.reload()
    end
  end
```

---

## Current state

- No `BUILD_ID` / `build-id` usage exists in the repo ([grep confirmed](next.config.js)).
- Home already uses client-side polling patterns (`fetch("/api/timesale")` in [`home.tsx`](src/app/[locale]/home/home.tsx)) and modals via [`MyModal`](src/app/components/mymodal.tsx) / daisyUI `modal modal-open` (e.g. [`coupon.tsx`](src/app/[locale]/home/coupon.tsx), [`campaign.tsx`](src/app/providers/campaign.tsx)).
- [`next.config.js`](next.config.js) has no custom `webpack` hook yet; Next.js 15 still supports `webpack(config, { buildId })`.

---

## Implementation plan

### 1. Expose build ID at compile time

Update [`next.config.js`](next.config.js):

- `require("webpack")`.
- Add a `webpack(config, { buildId })` function that pushes `webpack.DefinePlugin` so client code can read a stable `process.env.BUILD_ID` string inlined from the current build.

```js
config.plugins.push(
  new webpack.DefinePlugin({
    "process.env.BUILD_ID": JSON.stringify(buildId),
  }),
)
```

This matches the article and ensures the value in the browser bundle never changes until the user reloads.

### 2. Server endpoint for latest build ID

Add [`src/app/api/build-id/route.ts`](src/app/api/build-id/route.ts):

- `GET` handler returning `Response.json({ buildId: process.env.BUILD_ID })`.
- Set `Cache-Control: no-store` so CDNs/browsers do not serve a stale build ID.
- No auth (same class as [`src/app/api/timesale/route.ts`](src/app/api/timesale/route.ts)); lightweight public metadata.

### 3. TypeScript env typing

Add a small ambient declaration (e.g. [`src/types/env.d.ts`](src/types/env.d.ts)):

```ts
declare namespace NodeJS {
  interface ProcessEnv {
    BUILD_ID?: string
  }
}
```

Ensures `process.env.BUILD_ID` is typed in client and API code.

### 4. Home-only client component

Create [`src/app/[locale]/home/deployRefresh.tsx`](src/app/[locale]/home/deployRefresh.tsx) (`"use client"`):

| Concern | Approach                                                                                                                                                     |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Polling | `useEffect` + `setInterval` (30s), cleanup on unmount — same style as [`countdown.tsx`](src/app/components/countdown.tsx)                                    |
| Fetch   | `fetch("/api/build-id", { cache: "no-store" })` — no new dependency                                                                                          |
| Compare | Show modal only when both IDs exist and `serverBuildId !== process.env.BUILD_ID`                                                                             |
| Errors  | Fail silently (no modal on network/parse errors)                                                                                                             |
| Modal   | Non-closable daisyUI `modal modal-open` (no overlay dismiss, no close button) — article requirement; avoid extending `MyModal` which closes on overlay click |
| Action  | Single button → `window.location.reload()`                                                                                                                   |
| i18n    | `useTranslations("deployRefresh")`                                                                                                                           |

Constants at top of file: `POLL_INTERVAL_MS = 30_000`.

### 5. Mount on home page only

In [`src/app/[locale]/home/home.tsx`](src/app/[locale]/home/home.tsx), render `<DeployRefresh />` inside `<main id="home-page">` (e.g. after `<Coupon />` or at end of main). Polling stops automatically when the user navigates away because the component unmounts.

### 6. Translations

Add a `deployRefresh` namespace to all locale files under [`src/messages/`](src/messages/):

- `en.json`, `ja.json`, `ko.json`, `es.json`, `zh-Hans.json`, `zh-Hant.json`

Suggested keys:

- `title` — e.g. "Update available"
- `description` — e.g. "A new version of the site is available. Please reload to continue."
- `reload` — e.g. "Reload"

Reuse tone of existing [`modal`](src/messages/en.json) strings; keep copy short.

### 7. Optional minimal styles

Only if the default `modal` / `dialog` classes are insufficient, add a few lines to [`src/app/[locale]/home/home.scss`](src/app/[locale]/home/home.scss) (e.g. high z-index, centered text). Prefer existing global modal styles first.

---

## Files to touch

| File                                                                                 | Change                                |
| ------------------------------------------------------------------------------------ | ------------------------------------- |
| [`next.config.js`](next.config.js)                                                   | Webpack `DefinePlugin` for `BUILD_ID` |
| [`src/app/api/build-id/route.ts`](src/app/api/build-id/route.ts)                     | New API route                         |
| [`src/types/env.d.ts`](src/types/env.d.ts)                                           | Env typing                            |
| [`src/app/[locale]/home/deployRefresh.tsx`](src/app/[locale]/home/deployRefresh.tsx) | New client component                  |
| [`src/app/[locale]/home/home.tsx`](src/app/[locale]/home/home.tsx)                   | Mount component                       |
| [`src/messages/*.json`](src/messages/)                                               | `deployRefresh` strings (6 locales)   |
| [`src/app/[locale]/home/home.scss`](src/app/[locale]/home/home.scss)                 | Only if needed                        |

**Out of scope (per your request):** layout-wide provider, preview/member pages, [`hlsplayer`](src/app/components/hlsplayer/) changes.

---

## Verification

1. `npx eslint` on new/changed TS/TSX files.
2. `npm run build` — confirms webpack hook and types compile (pre-commit may run this anyway).
3. Manual smoke test:
   - Open `/en/home` (or locale home).
   - Note client `BUILD_ID` via devtools or temporary log.
   - Deploy/restart with a new build (or simulate by changing server `BUILD_ID` in dev).
   - Within ~30s, modal should appear; reload should load the new bundle and stop prompting.

---

## Notes / risks

- **Global config, home-only UX:** `next.config.js` and `/api/build-id` apply repo-wide, but only home users see the prompt until you later mount the component elsewhere (ticket text mentions "our next.js web sites").
- **Capistrano deploys:** Each deploy produces a new Next `buildId`; long-lived home tabs are the main target (common for performer-list browsing).
- **No `superagent`:** Use native `fetch` to match existing home API usage.
- **Unrelated git change:** `hlsplayer.scss` is deleted in the working tree; leave it out of this ticket unless you want that fixed separately.
