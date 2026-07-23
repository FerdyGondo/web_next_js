# Core Execution Flows

See also: `entrypoints.md`, `interfaces.md`.

## 1) Localized Page Request Flow

1. Request enters `src/middleware.ts`.
2. Middleware applies `next-intl` routing (`routing` from `src/app/conf/routing.ts`) and sets `x-pathname`/`viewport`.
3. Locale layout runs at `src/app/[locale]/layout.tsx`:
   - validates locale
   - loads `src/messages/<locale>.json`
   - resolves whitelabel via `getSiteDetail()` in `src/app/lib/whitelabel.ts`
   - mounts shared providers from `src/app/providers/providers.tsx`
4. Route page file executes (for example `src/app/[locale]/home/page.tsx` or `src/app/[locale]/preview/[performerName]/page.tsx`).

## 2) Home Online Performer List

Path: `src/app/[locale]/home/page.tsx` -> model -> DAO -> MySQL/Redis.

1. `home/page.tsx` calls `getUser()` and `ActiveSessionModel.getOnlinePerformers()`.
2. `ActiveSessionModel.getOnlinePerformers()` (`src/app/model/activeSessionModel.ts`) checks Redis key `active_session`.
3. On cache miss, it calls `ActiveSessionDAO.getOnlinePerformers()` (`src/app/dao/activeSessionDAO.ts`) to execute SQL against `vc_active_session` + joined tables.
4. Results are sorted/enriched in page logic (`sortOnlinePerformer`, user-specific hidden performer filtering, campaign/timesale checks).
5. `home/home.tsx` (client) renders UI and calls `/api/timesale/active` for time-sale modal data.

## 3) Preview Performer Page

Path: `src/app/[locale]/preview/[performerName]/page.tsx` -> multiple models/libs.

1. Page gets current user (`getUser()` in `src/app/lib/auth.ts`).
2. Fetches performer info via `PerformerModel.getPerformerInfo()`:
   - cache key `performerInfo_<performerName>`
   - DB lookup through `PerformerDAO.getPerformer()`
   - enrichment via ranking/image/comment/contact/category/wishlist lookups.
3. Fetches online status via `ActiveSessionModel.getPerformerOnlineStatushByName()`.
4. Fetches referral/favorite counts and optional Fanblebee/RTC metadata.
5. Passes everything into client component `previewContent.tsx`.
6. Client interactions use server actions in `src/app/[locale]/preview/[performerName]/action.ts` for:
   - `updateFavorite`
   - `addUserComment`
   - `setUserCommentLikes`

## 4) Favorite Update (Server Action Path)

Path: preview UI -> server action -> model -> DAO (master) -> cache invalidation.

1. `previewContent.tsx` triggers `updateFavorite(...)` from `preview/[performerName]/action.ts`.
2. Server action validates authenticated user via `getUser()`.
3. `ContactModel.updateFavorite()` (`src/app/model/contactModel.ts`) validates limits and state.
4. `ContactDAO` writes to master DB (`insert` or `update`).
5. Redis invalidation runs (`getFavorites_*`, `FAVORITE_TOTAL_CONTACT_*`).
6. Response propagates back to client to update local favorite state.

Related API route variant:

- `/api/contact/updateFavorite` (`src/app/api/contact/updateFavorite/route.ts`) performs similar flow with CORS headers.

## 5) Login With Token Flow

Path: login route -> login component -> server action -> auth/cookie setup.

1. `src/app/[locale]/login/page.tsx` renders shared login component.
2. `src/app/components/login/login.tsx` reads `token` query param and calls `loginWithToken`.
3. `src/app/[locale]/login/action.tsx#loginWithToken` verifies JWT (`NEXTAUTH_SECRET`) and expiration.
4. It resolves local user via `UserModel.getUserByMasterID`.
5. `finalizeUserAuthentication()` updates login timestamps (`updateLoginDate`) and sets cookies (`vauth`, `NetiA`, token refresh).
6. Client redirects to `/home`.

## 6) Whitelabel Site Detail Resolution

Two active paths share similar behavior:

- layout/page server path: `src/app/lib/whitelabel.ts#getSiteDetail`
- API path: `src/app/api/siteDetail/route.ts`

Common behavior:

1. Detect host (`headers().get("host")` or request body host).
2. For `*.dxlive.com`/`*.dxlive.01`, return `DX_SITE_DETAIL`.
3. Else check Redis (`SITE_DETAIL_CACHE_KEY_<host>`).
4. On miss, call external owner config URL (`WHITELABEL_OWNER_CONF_URL`) via `callGetSiteDetailAPI`.
5. Cache and return result.
