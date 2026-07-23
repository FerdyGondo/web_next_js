# Entrypoints

See also: `flows.md`, `repo_map.md`.

## Web Request Entrypoints

- Middleware:
  - `src/middleware.ts`
- Locale layout root:
  - `src/app/[locale]/layout.tsx`
- Locale pages (representative):
  - `src/app/[locale]/page.tsx`
  - `src/app/[locale]/home/page.tsx`
  - `src/app/[locale]/preview/[performerName]/page.tsx`
  - `src/app/[locale]/login/page.tsx`
  - `src/app/[locale]/member/**/page.tsx`

## API Route Entrypoints (`src/app/api/**/route.ts`)

- `GET /api/activeSession/getOnlinePerformers`
- `GET /api/activeSession/getUserStatus`
- `GET /api/activeSession/searchByName`
- `GET /api/performerInfo`
- `GET /api/viewerInfo`
- `POST /api/contact/updateFavorite`
- `GET /api/contact/getFavorite`
- `GET /api/contact/getChannelID`
- `POST /api/userComment`
- `POST /api/userCommentLikes`
- `GET /api/profile/screenName`
- `GET /api/timesale`
- `GET /api/timesale/active`
- `POST /api/timesale/purchase`
- `POST /api/siteDetail`
- `POST|GET /api/clearSiteDetail`
- `POST /api/hello`

## Server Action Entrypoints (high-traffic)

- Login actions:
  - `src/app/[locale]/login/action.tsx`
    - `login`
    - `finalizeUserAuthentication`
    - `loginWithToken`
- Preview actions:
  - `src/app/[locale]/preview/[performerName]/action.ts`
    - `addUserComment`
    - `setUserCommentLikes`
    - `updateFavorite`
- Other route-level action files exist under `src/app/[locale]/member/**`.

## Realtime Entrypoints

- WebSocket setup:
  - `src/app/providers/webSocket/webSocketProvider.tsx`
  - `src/app/lib/socket.ts`
- Notification UI hook-in:
  - `src/app/providers/webSocket/components/onlineNotification` (mounted from provider).

## Operational/CLI Entrypoints

- Local development:
  - `npm run dev`
- Production build validation:
  - `npm run build`
- Linting:
  - `npm run lint` or targeted `npx eslint <path>`
- Deploy tooling:
  - `Capfile` and deploy tasks referenced in `README.md`.

## Background/Long-Lived Processes Inside App Runtime

- MySQL pool keep-alive interval in `src/app/dao/database.ts`.
- Socket connection lifecycle and reconnect loops in `src/app/lib/socket.ts`.
- Redis client connection is lazily initialized and reused in `src/app/lib/redis.ts`.
