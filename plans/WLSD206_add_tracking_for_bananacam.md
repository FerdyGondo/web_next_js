---

name: WLSD-206 Tasks 1 and 3
overview: Implement reusable WL third-party tracking (head scripts + login conversion pixels) with bananacam as the first registry entry. Task 2 (PSS) is out of scope.
todos:

- id: config-wl-tracking-registry
content: Add src/app/conf/wlThirdPartyTracking.ts registry, types, and getWlThirdPartyTrackingByHost()
status: completed
- id: task1-generic-head-scripts
content: Add WlThirdPartyTrackingHead component and wire into locale layout by host lookup
status: completed
- id: task3-generic-login-conversion
content: Add wlThirdPartyConversion util and hook login.tsx via registry conversion rules
status: completed
- id: bananacam-registry-entry
content: Register bananacam (www + promo hosts) with tansyuku FPC script and ac_register conversion
status: completed
- id: validate-eslint-manual
content: Run eslint on changed files; document manual verification for bananacam + non-matching WL host
status: completed
- id: login-whitelabel-guard
content: Pass whitelabel from login/page.tsx and gate conversion on whitelabel?.site?.whitelabel
status: completed
- id: env-specific-wl-hosts
content: Support separate local, staging, and production host lists for each WL tracking entry
status: completed
- id: task3-once-per-conversion
content: Fire conversion independently on ac_register landing and persist a per-conversion dedupe key
status: completed
isProject: false

---

# WLSD-206: Reusable WL Third-Party Tracking (Tasks 1 and 3)

## Ticket Source

- **Tracker:** Jira — [WLSD-206](https://giganik.atlassian.net/browse/WLSD-206)
- **Summary:** Configure ASP tracking for bananacam.live
- **Status:** To Do
- **Scope for this plan:** Task 1 (VC) + Task 3 (VC) only. **Task 2 (PSS)** appends `ac_register=1` to the purchase-confirmation “go to site” URL — not implemented here.

## Design Goal (plan iteration)

Bananacam is the **first consumer**, not a one-off implementation. Introduce a **registry-based** pattern so additional whitelabel hosts can opt in with different head scripts and conversion rules without new layout/login plumbing.

## WL-only scope for login conversion

`[login.tsx](src/app/components/login/login.tsx)` is **shared** between DXLive and whitelabel (same `/login` route and token-login flow). Task 3 is **WL-only** by design:

- **Primary gate:** Host must match an entry in `WL_THIRD_PARTY_TRACKING` (DX hosts never match; conversion is a no-op).
- **Secondary gate (recommended):** Also require `whitelabel?.site?.whitelabel === true` before firing conversion — matches patterns in `[home.tsx](src/app/[locale]/home/home.tsx)` and other WL features; guards against a future registry misconfiguration.

No separate WL-only login component is required.

## Environment-specific host support

Each WL tracking entry should support different hosts for **local dev**, **staging**, and **production** so the same script and conversion behavior can be verified before release.

- Keep matching host-driven: the layout and login code still ask “does this hostname belong to a configured tracking entry?”
- Store hosts grouped by environment for readability and safer review.
- Matching should flatten all configured environment host lists, so local/staging/prod testing works without changing component logic.
- Production bananacam hosts remain `www.bananacam.live` and `promo.bananacam.live`.
- Local/staging bananacam hosts should be filled with the project’s actual test domains before implementation; use placeholders in the plan until confirmed.

## Requirements

### Task 1 — FPC script on bananacam WL sites (first registry entry)

Add this snippet to **[www.bananacam.live](http://www.bananacam.live)** and **promo.bananacam.live**:

```html
<script>
  ;(function () {
    var uqid = "11b6X3950f6P5dX8"
    var gid = "3"
    var a = document.createElement("script")
    a.dataset.uqid = uqid
    a.dataset.gid = gid
    a.src = "//ac.tansyuku.com/fpc/track.min.js"
    document.head.appendChild(a)
  })()
</script>
```

### Task 3 — Conversion on return from PSS (first registry entry)

When VC receives `ac_register=1` on `/login`, send **once per conversion** independently from the token-login flow:

```
GET https://ac.tansyuku.com/11b6X3950f6P5dX8/ac/?Z&gid=3&uid=account_registration&uid2=complete&status=2
```

**User decisions (confirmed):**

- Fire conversion when the configured query param/value is present on the landing URL, for example `ac_register=1`.
- Keep `loginWithToken()` independent:
  - Do **not** change `loginWithToken()` to know about Task 3.
  - Do **not** make conversion firing depend on `loginWithToken()` success/failure.
  - Keep the existing token-login behavior and redirect behavior unchanged.
- Fire the conversion **once per conversion**, not once per page load or once per browser session:
  - Do not fire again on reload.
  - Do not fire again when the user revisits from the confirmation page with the same URL/token.
  - Do not fire from a copied/shared current URL after the original conversion was already processed in the same browser.
  - Remove the conversion query param from browser history after handling so the current URL cannot be re-shared with the trigger intact.
- Bananacam entry must include environment-specific hosts:
  - **Local dev:** placeholder until confirmed
  - **Staging:** placeholder until confirmed
  - **Production:** `www.bananacam.live`, `promo.bananacam.live`

### Out of scope

- Task 2 (PSS parameter on confirmation button)
- WL Admin API fields for tracking config (future enhancement; registry file is sufficient for WLSD-206)
- Open Jira clarifications on param names / endpoint extras / point-purchase conversions

## Ticket Branch

- **Current branch:** `WLSD-206-bananacam-tracking` (clean worktree)
- **Action:** Continue on this branch

## Architecture

```mermaid
flowchart TD
  subgraph registry [wlThirdPartyTracking registry]
    Entry1[bananacam-tansyuku]
    EntryN[future WL entries]
  end

  Layout[locale layout]
  Login[login.tsx]
  HeadComp[WlThirdPartyTrackingHead]
  ConvUtil[fireWlThirdPartyConversionOnce]

  Host[request host header]
  Host --> Layout
  Host --> getByHost[getWlThirdPartyTrackingByHost]
  getByHost --> registry
  registry --> EnvHosts[local staging production hosts]
  getByHost --> HeadComp
  getByHost --> Login
  HeadComp -->|"headScripts[]"| ExtScripts[inline or external Script tags]
  Login -->|"WL host + whitelabel flag + param match"| ConvUtil
  ConvUtil --> Pixel[Image pixel GET]
```

```mermaid
sequenceDiagram
  participant User
  participant PSS
  participant VC as VC_any_page
  participant Login as VC_login
  participant Tracker as third_party_endpoint

  User->>VC: Visit WL host with registry entry
  VC->>Tracker: headScripts from registry

  PSS->>Login: /login?token=...&ac_register=1
  Login->>Login: WL host registry match and whitelabel flag
  Login->>Login: match conversion query param
  Login->>Login: conversion fingerprint not already stored
  Login->>Tracker: conversion pixel once per conversion
  Login->>Login: store conversion fingerprint and clean URL
  Login->>Login: continue token login independently
```

## Reusable Config Model

Create `[src/app/conf/wlThirdPartyTracking.ts](src/app/conf/wlThirdPartyTracking.ts)`.

### Types

```ts
type WlHeadScript =
  | { type: "inline"; id: string; content: string }
  | {
      type: "external"
      id: string
      src: string
      strategy?: "afterInteractive" | "lazyOnload"
      dataset?: Record<string, string>
    }

type WlConversionRule = {
  queryParam: string
  queryValue: string
  pixelUrl: string
  dedupeStorageKeyPrefix: string // namespaced per entry id, e.g. wl3p:bananacam-tansyuku:conversion
}

type WlThirdPartyTrackingEntry = {
  id: string // stable key, e.g. "bananacam-tansyuku"
  hosts: {
    local: readonly string[]
    staging: readonly string[]
    production: readonly string[]
  }
  headScripts: WlHeadScript[]
  conversion?: WlConversionRule // optional; only some WLs need login return pixels
}
```

### Registry + lookup

- `WL_THIRD_PARTY_TRACKING: WlThirdPartyTrackingEntry[]` — ordered list; **first matching host wins**
- `getWlThirdPartyTrackingHosts(entry)` — returns all local/staging/production hosts as one flat list
- `getWlThirdPartyTrackingByHost(host: string | null): WlThirdPartyTrackingEntry | null` — exact match against the flattened host list
- `getWlThirdPartyTrackingByHostFromClient(): ...` — thin wrapper using `window.location.hostname` for login client code

### Adding a new WL site later

1. Append a new entry to `WL_THIRD_PARTY_TRACKING` with that site’s `hosts.local`, `hosts.staging`, `hosts.production`, `headScripts`, and optional `conversion`.
2. No changes to layout or login components unless the trigger route differs from `/login` (not needed for WLSD-206).

### Bananacam entry (WLSD-206)

```ts
{
  id: "bananacam-tansyuku",
  hosts: {
    local: [
      // TODO: confirm local bananacam WL host(s), e.g. local.bananacam.live or a hosts-file alias
    ],
    staging: [
      // TODO: confirm staging bananacam WL host(s)
    ],
    production: ["www.bananacam.live", "promo.bananacam.live"],
  },
  headScripts: [
    {
      type: "inline",
      id: "bananacam-tansyuku-fpc",
      content: `(function(){ var uqid = "11b6X3950f6P5dX8"; ... })();`,
    },
  ],
  conversion: {
    queryParam: "ac_register",
    queryValue: "1",
    pixelUrl: "https://ac.tansyuku.com/11b6X3950f6P5dX8/ac/?Z&gid=3&uid=account_registration&uid2=complete&status=2",
    dedupeStorageKeyPrefix: "wl3p:bananacam-tansyuku:conversion",
  },
}
```

**Alternative head script shape** for future entries that only need an external loader (no inline IIFE):

```ts
{
  type: "external",
  id: "example-vendor-tracker",
  src: "//vendor.example/track.min.js",
  dataset: { uqid: "...", gid: "..." },
}
```

The generic head component renders either form via `next/script` (same pattern as `[src/app/components/googletag.tsx](src/app/components/googletag.tsx)`).

## Implementation Plan

### 1. Registry and helpers

- `[src/app/conf/wlThirdPartyTracking.ts](src/app/conf/wlThirdPartyTracking.ts)` — types, environment-grouped registry hosts, `getWlThirdPartyTrackingHosts`, `getWlThirdPartyTrackingByHost`, bananacam entry
- Keep bananacam ticket constants co-located in the bananacam registry object (not scattered across bananacam-named files)
- Use exact host matching for every configured local/staging/production host.

### 2. Task 1 — Generic layout head component

Create `[src/app/components/wlThirdPartyTrackingHead.tsx](src/app/components/wlThirdPartyTrackingHead.tsx)`:

- Props: `host: string | null` (from server `headers()`)
- Lookup entry via `getWlThirdPartyTrackingByHost(host)`
- If no entry or `headScripts` empty → render nothing
- For each `headScripts` item:
  - `inline` → `<Script id={...} strategy="afterInteractive">{content}</Script>`
  - `external` → `<Script id={...} src={...} strategy={...} data-*={dataset} />`

Wire in `[src/app/[locale]/layout.tsx](src/app/[locale]/layout.tsx)`:

- Read `host` from `headers()`
- Render `<WlThirdPartyTrackingHead host={host} />` next to `<GoogleTagHead />` on **all routes** for any registered host

### 3. Task 3 — Generic conversion helper + login hook

Create `[src/app/util/wlThirdPartyConversion.ts](src/app/util/wlThirdPartyConversion.ts)`:

- `getWlThirdPartyConversionDedupeKey(rule: WlConversionRule, conversionId: string): Promise<string>`
  - Use Web Crypto SHA-256 over the conversion identifier.
  - Return `${rule.dedupeStorageKeyPrefix}:${sha256}`.
  - Do **not** store the raw token or raw landing URL in browser storage.
- `hasWlThirdPartyConversionFired(rule, conversionId): Promise<boolean>`
  - Read `localStorage` using the derived dedupe key.
  - Use `localStorage`, not `sessionStorage`, so reloads and later revisits in the same browser do not refire.
- `fireWlThirdPartyConversionOnce(rule: WlConversionRule, conversionId: string): Promise<boolean>`
  - Client guard (`typeof window`)
  - Compute the dedupe key from `conversionId`.
  - For WLSD-206, derive `conversionId` in `login.tsx` from the tracking entry id, conversion param/value, pathname, and token when present. If no token is present, fall back to the entry id + param/value + pathname so `ac_register=1` still fires at most once in that browser for that landing condition.
  - If localStorage already contains the key, return `false` and do not fire
  - Set localStorage key before firing; pixel via `new Image().src = rule.pixelUrl`
  - Return `true` when the pixel was attempted

Update `[src/app/[locale]/login/page.tsx](src/app/[locale]/login/page.tsx)`:

- Call `getSiteDetail()` (same as layout and other WL pages)
- Pass `isWhitelabel={!!whitelabel?.site?.whitelabel}` into `Login` (or pass full `whitelabel` object if preferred)

Update `[src/app/components/login/login.tsx](src/app/components/login/login.tsx)`:

- Add prop: `isWhitelabel: boolean` (default `false` for safety)
- Keep `_loginWithToken(token)` focused on authentication only; do not add tracking concerns to it.
- Handle conversion in the existing landing `useEffect`, before or alongside the existing token-login call, but independent from `_loginWithToken`.
- Fire conversion only when **all** are true:
  1. `isWhitelabel` (explicit WL context)
  2. `getWlThirdPartyTrackingByHostFromClient()` returns an entry with `conversion`
  3. `searchParams.get(conversion.queryParam) === conversion.queryValue`
  4. `fireWlThirdPartyConversionOnce(entry.conversion, conversionId)` returns `true`
- Whether the pixel fires or is skipped as a duplicate, remove the conversion query param from the current browser URL with `window.history.replaceState(...)` after conversion handling.
- Existing token login flow stays unchanged and still runs when `token` exists.

Example guard:

```ts
const conversionId = [
  trackingEntry.id,
  conversion.queryParam,
  conversion.queryValue,
  window.location.pathname,
  token || "no-token",
].join(":")

const shouldFireConversion =
  isWhitelabel &&
  conversion &&
  searchParams?.get(conversion.queryParam) === conversion.queryValue

if (shouldFireConversion) {
  await fireWlThirdPartyConversionOnce(conversion, conversionId)
  removeConversionQueryParam(conversion.queryParam)
}
```

Add `removeConversionQueryParam(paramName: string): void` in `[src/app/components/login/login.tsx](src/app/components/login/login.tsx)` or `[src/app/util/wlThirdPartyConversion.ts](src/app/util/wlThirdPartyConversion.ts)`:

```ts
function removeConversionQueryParam(paramName: string) {
  const url = new URL(window.location.href)
  url.searchParams.delete(paramName)
  window.history.replaceState(window.history.state, "", url.toString())
}
```

**Note:** Registry host lookup alone is sufficient for bananacam today; the `isWhitelabel` prop is defense-in-depth and documents WL-only intent in code. Task 3 is intentionally independent from `loginWithToken()`; `ac_register=1` controls the pixel trigger, while localStorage dedupe and URL cleanup prevent repeated calls.

### 4. Future extensibility (documented, not built in WLSD-206)

| Extension                       | Approach                                                                                           |
| ------------------------------- | -------------------------------------------------------------------------------------------------- |
| New WL host / vendor            | Add registry entry only                                                                            |
| Local/staging/prod testing      | Fill `hosts.local`, `hosts.staging`, and `hosts.production` for that entry                         |
| Different inline JS per site    | `headScripts: [{ type: "inline", content: "..." }]`                                                |
| Multiple tags per site          | Multiple items in `headScripts[]`                                                                  |
| Different conversion param/URL  | Per-entry `conversion` block                                                                       |
| Different conversion identifier | Pass a different stable `conversionId` to `fireWlThirdPartyConversionOnce`; hash before storage    |
| Config from WL Admin API        | Later: merge API payload into registry at `getSiteDetail()` time; keep same component/util surface |

### 5. Validation

```bash
./node_modules/.bin/eslint \
  src/app/conf/wlThirdPartyTracking.ts \
  src/app/components/wlThirdPartyTrackingHead.tsx \
  src/app/util/wlThirdPartyConversion.ts \
  src/app/[locale]/layout.tsx \
  src/app/[locale]/login/page.tsx \
  src/app/components/login/login.tsx
```

| Step                                                                                                    | Expected                                                                                                               |
| ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Visit confirmed local bananacam host                                                                    | `track.min.js` from registry inline loader                                                                             |
| Visit confirmed staging bananacam host                                                                  | `track.min.js` from registry inline loader                                                                             |
| Visit `www.bananacam.live`                                                                              | `track.min.js` from registry inline loader                                                                             |
| Visit `promo.bananacam.live`                                                                            | Same                                                                                                                   |
| Visit other WL host (no registry entry)                                                                 | No third-party tracking scripts                                                                                        |
| `/login?ac_register=1` on dxlive.com                                                                    | No conversion (no registry match; `isWhitelabel` false)                                                                |
| `/login?token=<valid-registration-token>&ac_register=1` on configured local/staging/prod bananacam host | One conversion GET; localStorage dedupe key set; URL no longer contains `ac_register`; token login continues unchanged |
| `/login?ac_register=1` without token                                                                    | One conversion GET at most once for that browser/path/rule; URL no longer contains `ac_register`                       |
| `/login?token=<invalid-or-expired-token>&ac_register=1`                                                 | Conversion handling remains independent; token login may fail, but pixel dedupe/URL cleanup still follows Task 3 rules |
| Reload after successful redirect handling                                                               | No second conversion GET; URL param already removed                                                                    |
| Revisit same confirmation URL with same token in same browser                                           | No second conversion GET due to persisted dedupe key                                                                   |
| Share/copy the current browser URL after handling                                                       | Shared URL does not include `ac_register`                                                                              |
| Add another local/staging/prod host to a registry entry                                                 | Confirms testing can be done without component changes                                                                 |

## Planned Edit Diff (preview — not applied)

| File                                              | Change                                                                                           |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `src/app/conf/wlThirdPartyTracking.ts`            | **New/update** — environment-specific host type, host flattening helper, lookup, bananacam entry |
| `src/app/components/wlThirdPartyTrackingHead.tsx` | **New** — generic head script renderer                                                           |
| `src/app/util/wlThirdPartyConversion.ts`          | **New/update** — generic once-per-conversion pixel with hashed localStorage dedupe               |
| `src/app/[locale]/layout.tsx`                     | Wire `WlThirdPartyTrackingHead` with host                                                        |
| `src/app/[locale]/login/page.tsx`                 | `getSiteDetail()`; pass `isWhitelabel` to `Login`                                                |
| `src/app/components/login/login.tsx`              | Registry + `isWhitelabel` gated conversion on `/login`                                           |

**Removed from prior plan:** bananacam-specific filenames (`bananacamAsp.ts`, `bananacamAspTracking.tsx`, `bananacamAspConversion.ts`).

## Traceability Matrix

| AC                                        | Implementation                                                     | Validation                                       |
| ----------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------ |
| Task 1: FPC on www + promo bananacam      | Registry `headScripts` + layout head component                     | Network: `track.min.js`                          |
| Task 1: FPC on local/staging test hosts   | `hosts.local` / `hosts.staging` in registry                        | Network: `track.min.js` on configured test hosts |
| Task 1: Reusable for other WLs            | Registry pattern; no host hardcoding in components                 | Add second test entry optional                   |
| Task 1: Support other JS snippets         | `inline` / `external` head script types                            | Config-only change for new vendor                |
| Task 3: Detect `ac_register=1`            | Registry `conversion` + login searchParams                         | Manual URL                                       |
| Task 3: WL-only (no DX impact)            | Host registry + `isWhitelabel` on login                            | DX `/login?ac_register=1` no pixel               |
| Task 3: Stay independent from token login | Conversion handled in landing effect, not inside `_loginWithToken` | Token login behavior unchanged                   |
| Task 3: GET conversion endpoint           | `fireWlThirdPartyConversionOnce(rule, conversionId)`               | Network pixel once                               |
| Task 3: Once per conversion               | Hashed token-based localStorage dedupe + URL param cleanup         | Reload/revisit/share-current-URL tests           |
| Task 3: Reusable conversion rules         | Per-entry `conversion` block                                       | Different param/URL per future entry             |

## Review / Risk Notes

- **Registry maintenance:** New WL tracking is a config change; code review should treat `content` strings as trusted (added by engineers, not user input).
- **Host matching:** Exact hostname only; entries group hosts by local/staging/production for easier testing and review. Future entries can add `hostSuffix` matching later if needed.
- **Shared login route:** Conversion logic lives in shared `login.tsx` but is inactive on DX via registry miss and explicit `isWhitelabel` guard.
- **Conversion dedupe:** Use hashed conversion identifiers in `localStorage`; do not store raw tokens or raw URLs. This prevents duplicate pixels for reloads and same-browser revisits with the same registration redirect.
- **URL cleanup:** Remove the conversion query param from browser history after successful handling to reduce accidental re-fire from refresh/current-URL sharing.
- **Cross-browser URL sharing:** A copied original confirmation URL opened in a different browser cannot be deduped by client storage alone. Full cross-device idempotency would require a server-side conversion ledger keyed by user/conversion id, which is outside WLSD-206 unless product requires it.
- **PSS dependency:** Conversion requires Task 2 to append the param named in each entry’s `conversion` block.
- **CSP:** If a WL site adds strict Content-Security-Policy later, external/inline script domains may need allowlisting per vendor.

## Open Questions

- What exact local dev hostnames should be configured for bananacam testing?
- What exact staging hostnames should be configured for bananacam testing?

## User Acceptance Checkpoint

After implementation: bananacam behaves per ticket; adding another WL is a registry-only change with no layout/login edits.
