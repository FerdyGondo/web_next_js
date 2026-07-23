# NextButton.tsx parity with nextButton.js

## Summary

The reference [nextButton.js](~/Project/vchat/vchat_webrtc/frontend/src/profile/components/nextButton.js) implements:

- **Storage**: Persist a list of performer names under `PREVIEW_PERFORMER` or `MEMBER_PREVIEW_PERFORMER` (member vs guest).
- **Initial load**: On mount, try cached list via `loadLocalPerformers()`; if current performer is last in the list or cache empty, fetch fresh data via `loadPerformers()` (JSONP).
- **JSONP**: Load script from `${DXLIVE_URL}/json/random_preview_no_hide?freechatApi=1&isGuest=1` (guests) or without `isGuest=1` (members). Callback sets `window.performers` with `{ online: Record<name, { freechat }>, free: string[] }`.
- **Filtering**: `filterUnwatchPerformers` keeps performers not yet in local list (and for members, excludes `freechat === '1'`). `createPerformersList` merges filtered list; for members only "standby" (non-freechat) performers.
- **Next/Previous**: `setPerformer(list)` sets next to `list[index+1]` or `list[0]`; previous from current index in local list via `setPrevious()`.
- **UI**: Render previous (angle-left) and next (angle-right) links only when respective performer is set.

Current [NextButton.tsx](src/app/[locale]/preview/[performerName]/components/NextButton.tsx) has state and KEY but no `useEffect`, no loader/filter/setPerformer logic, and no JSX.

## Adaptations for Next.js

| Reference                                       | Next.js                                                                                                                          |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Sync `getItem` / `setItem` / `removeItem`       | Async `getLocalStorage` / `setLocalStorage` / `clearLocalStorage` from [src/app/lib/storage.ts](src/app/lib/storage.ts)          |
| `props.t('currentSiteLang')`                    | Use `locale` prop (already passed from [PreviewVideo.tsx](src/app/[locale]/preview/[performerName]/components/PreviewVideo.tsx)) |
| `<a href={/${langPath}/mobilePreview/${name}}>` | `<Link href={/${locale}/preview/${name}}>` from [src/app/lib/navigation.ts](src/app/lib/navigation.ts)                           |
| `REACT_APP_DXLIVE_URL`                          | Use `process.env.NEXT_PUBLIC_PC_SITE_URL` (e.g. `https://www.dxlive.01.stg.vc`) as base for `/json/random_preview_no_hide`       |
| Sync in `useEffect`                             | Run async load in `useEffect` via an async IIFE and store results with setters                                                   |

## Implementation steps

### 1. Types and globals

- Add a global type for the JSONP payload, e.g. `window.performers: { online: Record<string, { freechat?: string }>, free: string[] }` (declare in the component file or a small `nextButton.d.ts` if preferred).
- Keep `NextButtonProps` as is; ensure `t` is used for `t('next')` and `t('previous')` (and remove any `currentSiteLang` usage).

### 2. Storage helpers (async)

- **loadLocalPerformers**: async function that:
  - `const localPerformers = (await getLocalStorage(KEY)) ?? []`
  - If `localPerformers.length === 0`: push `performerName`, `await setLocalStorage(KEY, localPerformers)`, return `null`.
  - Else: if current performer not in list, push and save; get current index; if index !== last index, return `localPerformers`, else return `null`.
- **saveToLocal**: `(list: string[]) => setLocalStorage(KEY, list)` (async).
- **filterUnwatchPerformers** and **createPerformersList** need to read from storage; pass KEY and use `await getLocalStorage(KEY)` inside (or pass in local list). For member branch, use `onlinePerformers[performer]?.freechat !== '1'` to avoid runtime errors.

### 3. loadPerformers (JSONP)

- Build URL: `const base = process.env.NEXT_PUBLIC_PC_SITE_URL`; url = `${base}/json/random_preview_no_hide?freechatApi=1${isMember ? '' : '&isGuest=1'}`.
- Use existing `scriptLoader(src, callback)`. In callback: read `window.performers` (with type assertion), then call `createPerformersList(performers.online, performers.free)` (async), then `setPerformer(performersList ?? await getLocalStorage(KEY))` (or fallback to stored list / clear and set from storage as in reference).
- Match reference behavior: if `performers.free.length > 0` use created list (or fallback to stored); else set from stored and call `clearLocalStorage(KEY)`.

### 4. setPerformer and setPrevious

- **setPerformer(freePerformer: string[] | null)**: if !freePerformer or length 0 return. Find index of `performerName`. If index >= 0: set next to `freePerformer[index + 1] ?? freePerformer[0]`; call `setPrevious()`. Else: set next to `freePerformer[0]`, call `setPrevious()`.
- **setPrevious**: async: get `localPerformers = (await getLocalStorage(KEY)) ?? []`; if length > 1 and current index > 0, set previous to `localPerformers[currentIndex - 1]`.

Because `setPrevious` and storage reads are async, the flow that calls `setPerformer` then `setPrevious` will need to await storage once and then call both state setters (e.g. `setPrevious` becomes async and is awaited where it's used, or we pass the local list into `setPerformer` and compute previous from it there to avoid a second async read).

### 5. useEffect

- Single effect (empty deps): async IIFE that:
  - `const local = await loadLocalPerformers()`
  - if (local) `setPerformer(local)` (and then run setPrevious logic, e.g. by having setPerformer accept optional pre-fetched local list for previous)
  - else `loadPerformers()`
- Ensure `loadPerformers` and `setPerformer` see latest KEY and performerName (they're in closure; no need to put them in deps if we only run once on mount; reference uses `[]`).

### 6. JSX

- Same structure as reference: only render when `previousPerformer || nextPerformer`.
  - Previous: `<span className="previous-button-sec" style={{ zIndex: 2000 }}><Link href={/${locale}/preview/${previousPerformer}}><i className="fa-solid fa-angle-left" />{t('previous')}</Link></span>`
  - Next: `<span className="next-button-sec" style={{ zIndex: 2000 }}><Link href={/${locale}/preview/${nextPerformer}}><i className="fa-solid fa-angle-right" />{t('next')}</Link></span>`
- Use `Link` from `@/app/lib/navigation` for client-side navigation and locale.

### 7. Cleanup

- Remove unused `useCallback` and `OnlinePerformerType` import.
- Optionally remove or gate `console.log` from the reference for production.

### 8. Edge cases (match reference)

- When `filterUnwatchPerformers` returns empty: trim local list to `commonItems` (items in both local and `performers`) and save.
- When `createPerformersList` returns empty or falsy: use `getItem(KEY)` (stored list) in `loadPerformers` for `setPerformer`.
- Guard `onlinePerformers[performer]` with optional chaining when `isMember` is true.

## Files to change

- **[src/app/[locale]/preview/[performerName]/components/NextButton.tsx](src/app/[locale]/preview/[performerName]/components/NextButton.tsx)**: Add full logic (async load, JSONP, filters, setPerformer/setPrevious), fix imports, add JSX. No changes to PreviewVideo or storage API.

## Optional

- Add `NEXT_PUBLIC_DXLIVE_JSON_URL` and use it instead of `NEXT_PUBLIC_PC_SITE_URL` if the JSON endpoint should differ from the PC site base URL.
