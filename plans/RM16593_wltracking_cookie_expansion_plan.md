---
name: WL Tracking Cookie Expansion
overview: Apply the existing home-page wl tracking flow to faq, join, ranking, index, and preview routes by passing the server action to client components and invoking it from query params in a mount effect.
todos:
  - id: faq-wl-tracking
    content: Wire setWlTrackingCookie through faq page + faqContent and call it from URL params
    status: completed
  - id: join-wl-tracking
    content: Wire setWlTrackingCookie through join page + join component and call it from URL params
    status: completed
  - id: ranking-wl-tracking
    content: Wire setWlTrackingCookie through ranking page + ranking component and call it from URL params
    status: completed
  - id: index-wl-tracking
    content: Wire setWlTrackingCookie through locale page + index/whitelabelIndex components
    status: completed
  - id: validate-targeted-lint
    content: Run eslint on changed files and confirm no introduced issues
    status: completed
  - id: preview-wl-tracking
    content: Wire setWlTrackingCookie through preview performer page + previewContent and call it from URL params
    status: pending
isProject: false
---

# Expand wlTracking Cookie Calls to Additional Pages

## Goal

Mirror the existing `home` behavior so pages can persist `wl_click_id` (and optional `origin`) through `setWlTrackingCookie` when URL params are present.

## Reference Pattern

Use the same two-part pattern currently in:

- [`/Users/csabado/Projects/nextjs_vc/vchat_web_nextjs/src/app/[locale]/home/page.tsx`](/Users/csabado/Projects/nextjs_vc/vchat_web_nextjs/src/app/[locale]/home/page.tsx) (server action import + prop passing)
- [`/Users/csabado/Projects/nextjs_vc/vchat_web_nextjs/src/app/[locale]/home/home.tsx`](/Users/csabado/Projects/nextjs_vc/vchat_web_nextjs/src/app/[locale]/home/home.tsx) (client `useSearchParams` + `useEffect` call guarded by whitelist label flag)

## Planned Changes

### 1) FAQ route wiring

- Update [`/Users/csabado/Projects/nextjs_vc/vchat_web_nextjs/src/app/[locale]/faq/page.tsx`](/Users/csabado/Projects/nextjs_vc/vchat_web_nextjs/src/app/[locale]/faq/page.tsx)
  - Import `setWlTrackingCookie` from `@/app/lib/util`.
  - Pass it into `FaqContent` as a prop.
- Update [`/Users/csabado/Projects/nextjs_vc/vchat_web_nextjs/src/app/[locale]/faq/faqContent.tsx`](/Users/csabado/Projects/nextjs_vc/vchat_web_nextjs/src/app/[locale]/faq/faqContent.tsx)
  - Add `useSearchParams` usage.
  - Read `wl_click_id` and `origin` query params.
  - In mount effect, call `setWlTrackingCookie({ wl_click_id, ...(origin && { origin }) })` only when `whitelabel` is true and `wl_click_id` exists.

### 2) Join route wiring

- Update [`/Users/csabado/Projects/nextjs_vc/vchat_web_nextjs/src/app/[locale]/join/page.tsx`](/Users/csabado/Projects/nextjs_vc/vchat_web_nextjs/src/app/[locale]/join/page.tsx)
  - Import `setWlTrackingCookie` and pass it into `Join`.
- Update [`/Users/csabado/Projects/nextjs_vc/vchat_web_nextjs/src/app/[locale]/join/join.tsx`](/Users/csabado/Projects/nextjs_vc/vchat_web_nextjs/src/app/[locale]/join/join.tsx)
  - Add `useSearchParams` and query extraction.
  - Add a mount effect matching `home` logic to invoke `setWlTrackingCookie` for whitelabel traffic.

### 3) Ranking route wiring

- Update [`/Users/csabado/Projects/nextjs_vc/vchat_web_nextjs/src/app/[locale]/ranking/page.tsx`](/Users/csabado/Projects/nextjs_vc/vchat_web_nextjs/src/app/[locale]/ranking/page.tsx)
  - Import `setWlTrackingCookie` and pass into `Ranking`.
- Update [`/Users/csabado/Projects/nextjs_vc/vchat_web_nextjs/src/app/[locale]/ranking/ranking.tsx`](/Users/csabado/Projects/nextjs_vc/vchat_web_nextjs/src/app/[locale]/ranking/ranking.tsx)
  - Add `useSearchParams` + effect-based call to `setWlTrackingCookie` with the same parameter structure and guard conditions.

### 4) Index route wiring (white label index only)

- Update [`/Users/csabado/Projects/nextjs_vc/vchat_web_nextjs/src/app/[locale]/page.tsx`](/Users/csabado/Projects/nextjs_vc/vchat_web_nextjs/src/app/[locale]/page.tsx)
  - Import `setWlTrackingCookie`.
  - Pass action into `WhitelabelIndex` only.
- Update [`/Users/csabado/Projects/nextjs_vc/vchat_web_nextjs/src/app/[locale]/whitelabelIndex.tsx`](/Users/csabado/Projects/nextjs_vc/vchat_web_nextjs/src/app/[locale]/whitelabelIndex.tsx)
  - Add search param parsing + guarded call in `useEffect` so WL tracking cookie is set only for white label index.

### 5) Preview route wiring (performer preview page)

- Update [`/Users/csabado/Projects/nextjs_vc/vchat_web_nextjs/src/app/[locale]/preview/[performerName]/page.tsx`](/Users/csabado/Projects/nextjs_vc/vchat_web_nextjs/src/app/[locale]/preview/[performerName]/page.tsx)
  - Import `setWlTrackingCookie`.
  - Pass action into `PreviewContent`.
- Update [`/Users/csabado/Projects/nextjs_vc/vchat_web_nextjs/src/app/[locale]/preview/[performerName]/previewContent.tsx`](/Users/csabado/Projects/nextjs_vc/vchat_web_nextjs/src/app/[locale]/preview/[performerName]/previewContent.tsx)
  - Add `useSearchParams` usage.
  - Read `wl_click_id` and `origin` query params.
  - In mount effect, call `setWlTrackingCookie({ wl_click_id, ...(origin && { origin }) })` only when `whitelabel` is true and `wl_click_id` exists.

## Consistency Rules for All Target Client Components

- Keep behavior aligned with `home`:
  - parse `wl_click_id` and `origin` from URL
  - call server action only when whitelabel context is true and `wl_click_id` exists
  - pass `origin` only when present
- Keep effect dependency suppression/style aligned with existing code conventions where needed.

## Validation

- Run targeted lint on changed files:
  - `npx eslint src/app/[locale]/faq/page.tsx src/app/[locale]/faq/faqContent.tsx src/app/[locale]/join/page.tsx src/app/[locale]/join/join.tsx src/app/[locale]/ranking/page.tsx src/app/[locale]/ranking/ranking.tsx src/app/[locale]/page.tsx src/app/[locale]/whitelabelIndex.tsx src/app/[locale]/preview/[performerName]/page.tsx src/app/[locale]/preview/[performerName]/previewContent.tsx`
- Manual sanity check:
  - open each target page (including preview detail page) with `?wl_click_id=test123&origin=internal`
  - verify no runtime errors and cookie-setting action path executes similarly to home flow.
