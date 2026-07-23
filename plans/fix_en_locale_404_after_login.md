# Fix 404 on login for locale "en"

## Root cause

- **Middleware** ([src/middleware.ts](src/middleware.ts)) uses `localePrefix: "as-needed"` and `defaultLocale: "en"`, so the default locale has no URL prefix (e.g. `/home` for English).
- **Navigation** ([src/app/lib/navigation.ts](src/app/lib/navigation.ts)) is created with only `locales: LOCALES`, so it uses next-intl's default `localePrefix: "always"`. That makes `redirect({ href: '/home', locale: 'en' })` resolve to **/en/home** instead of **/home** (see [next-intl discussion #1182](https://github.com/amannn/next-intl/discussions/1182)).

Flow for **en** today:

1. After login, `redirect({ href: '/home', locale: locale })` in [src/app/components/login/login.tsx](src/app/components/login/login.tsx) sends the user to **/en/home**.
2. Middleware sees `/en/home` as a superfluous default-locale prefix and redirects to **/home**.
3. The request for **/home** must be rewritten internally to `[locale]/home` with `locale = "en"`. If that rewrite is not applied correctly in this path, Next.js looks for `app/home/page.tsx` (which does not exist) and returns **404**.

For **ja** (and other non-default locales), `redirect()` produces **/ja/home**, which the middleware keeps and rewrites to `[locale]/home` with `locale = "ja"`, so no 404.

So the problem is specific to the default locale because of the redirect chain and the unprefixed path **/home**.

## Recommended fix

Use the **same routing config** for both middleware and navigation so that for locale `"en"` the redirect goes directly to **/home** (no prefix), avoiding the redirect chain and relying on a single rewrite.

### Option A (recommended): Shared routing config

1. **Define routing once**
   Add a small routing module (e.g. `src/app/conf/routing.ts` or next-intl style `src/i18n/routing.ts`) using `defineRouting` from `next-intl/routing` with:

- `locales`: same as current (from config)
- `defaultLocale: "en"`
- `localePrefix: "as-needed"`

1. **Use it in middleware**
   In [src/middleware.ts](src/middleware.ts), replace the inline config passed to `createMiddleware` with this shared routing object (and keep `localeDetection: true` if desired).
2. **Use it in navigation**
   In [src/app/lib/navigation.ts](src/app/lib/navigation.ts), call `createNavigation(routing)` (or the equivalent that accepts the same config) instead of `createNavigation({ locales: LOCALES })`.

Result: `redirect({ href: '/home', locale: 'en' })` will produce **/home**. The first request after login is **/home**; the middleware rewrites it to `[locale]/home` with `locale = "en"` and the page loads without 404.

### Option B: Minimal change (navigation only)

If you prefer not to introduce a shared routing module yet:

- In [src/app/lib/navigation.ts](src/app/lib/navigation.ts), pass the same options as the middleware into `createNavigation`:
  - `locales: LOCALES`
  - `defaultLocale: "en"`
  - `localePrefix: "as-needed"`

That alone aligns redirect URLs with the middleware and should fix the en 404. Option A is better long-term so middleware and navigation cannot drift.

## Files to touch

| File                                                      | Change                                                                                                               |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| New: `src/app/conf/routing.ts` (or `src/i18n/routing.ts`) | Define routing with `defineRouting` (locales, defaultLocale, localePrefix).                                          |
| [src/middleware.ts](src/middleware.ts)                    | Use the shared routing config in `createMiddleware`.                                                                 |
| [src/app/lib/navigation.ts](src/app/lib/navigation.ts)    | Use the shared routing config in `createNavigation` (Option A) or add `defaultLocale` and `localePrefix` (Option B). |

## Optional follow-up

- **Other redirects**: [src/app/lib/auth.ts](src/app/lib/auth.ts) and other places that call `redirect({ href: '...', locale })` will automatically benefit once navigation uses the same routing config; no code changes needed there.
- **Hardcoded links**: Some links use `/${locale}/home` or `/home` (e.g. [logout](src/app/components/logout/logout.tsx), [header](src/app/components/header/header.tsx)). Those are consistent with either prefixed or unprefixed behavior; no change required unless you want to standardize on the `Link` component and path helpers everywhere.

## Summary

- **Cause**: Navigation builds **/en/home** for locale `"en"`; middleware then redirects to **/home**, and the handling of the unprefixed **/home** request can lead to 404 for the default locale only.
- **Fix**: Use the same `localePrefix` and `defaultLocale` in navigation (and ideally a shared routing config with the middleware) so post-login redirect for `"en"` goes to **/home** and the middleware rewrites it once, eliminating the 404.
