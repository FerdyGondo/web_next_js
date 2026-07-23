# Key Interfaces and Contracts

See also: `flows.md`, `conventions.md`.

## Routing and Locale Contracts

- `routing` (`src/app/conf/routing.ts`)
  - source of supported locales and default locale.
- middleware matcher (`src/middleware.ts`)
  - excludes `/api`, `_next`, and static assets from locale rewriting.
- navigation wrapper (`src/app/lib/navigation.ts`)
  - exports `Link`, `useRouter`, `usePathname`, `redirect` from `next-intl` navigation.

## Layout/Provider Contract

- `src/app/[locale]/layout.tsx` expects:
  - locale param in route segment
  - loaded locale messages
  - whitelabel object from `getSiteDetail()`
- `Providers` (`src/app/providers/providers.tsx`) takes:
  - `locale: string`
  - `whitelabel: any`
  - `children: ReactNode`

## Data Access Contract (Model -> DAO)

- Base DAO (`src/app/dao/dao.ts`)
  - generic methods: `query`, `select`, `insert`, `update`, transaction helpers.
  - DB target chosen by constructor (`MASTER`, `SLAVE`, `POINT_MASTER`, etc).
- Connection factory (`src/app/dao/database.ts`)
  - creates and caches mysql pools keyed by DB target from `src/app/conf/database`.
- Model classes (`src/app/model/*Model.ts`)
  - orchestrate business rules + caching + multi-DAO joins.
  - examples:
    - `ActiveSessionModel` for online performer/session data.
    - `PerformerModel` for profile aggregation.
    - `ContactModel` for favorite state and limits.

## Authentication/User Contract

- `getUser(forceLogin?: boolean)` in `src/app/lib/auth.ts`
  - returns `UserType`-shaped object when `vauth` + `NetiA` cookies are valid.
  - returns empty object `{}` when unauthenticated.
  - optional redirect behavior when `forceLogin=true`.
- `authenticate({ email, password })`
  - calls external auth API (`NEXT_PUBLIC_AUTH_API/login`) and returns `AuthResponse`.

## Cache Contract

- Redis helper functions in `src/app/lib/redis.ts`:
  - `redisSet(key, value, expire?)`
  - `redisGet(key)` (returns JSON-parsed value)
  - `redisDel(key)`
  - `redisSetNx(key, value, expireSeconds?)` for lock-style writes
- Common key families used by flows:
  - `active_session`
  - `performerInfo_<name>`
  - `webrtc_pfinfo_api_<name>_<viewerId>`
  - `FAVORITE_*`
  - `SITE_DETAIL_CACHE_KEY_<host>`

## API Route Contract Shape

- API routes are Next.js route handlers at `src/app/api/**/route.ts`.
- Most handlers return `new Response(JSON.stringify(data))`.
- Several public-facing routes include CORS headers restricted by `ORIGIN` in `src/app/conf/config.ts`.
- Representative handlers:
  - `src/app/api/performerInfo/route.ts`
  - `src/app/api/contact/updateFavorite/route.ts`
  - `src/app/api/activeSession/getOnlinePerformers/route.ts`
  - `src/app/api/siteDetail/route.ts`

## Realtime Contract

- Socket bootstrap: `SocketClient` in `src/app/lib/socket.ts`.
- Context provisioning: `WebSocketProvider` in `src/app/providers/webSocket/webSocketProvider.tsx`.
- Event assumptions:
  - emits `"authenticate"` on connect
  - listens for `"authenticated"` and `"auth_error"`
  - reconnect behavior is bounded (`MAX_RECONNECT=3`).
