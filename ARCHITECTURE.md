# ARCHITECTURE.md

This document describes how `vchat_web_nextjs` is structured today, based on the current code paths.

## System Shape

- Framework/runtime: Next.js App Router (`src/app`) with React 19 + TypeScript.
- Locale strategy: `next-intl` middleware + locale segment routes under `src/app/[locale]`.
- Backend style inside repo: server-side route handlers (`src/app/api/**/route.ts`) and server actions (`"use server"` files).
- Data path: Model layer (`src/app/model`) over DAO layer (`src/app/dao`) over MySQL pools (`src/app/dao/database.ts`).
- Cache path: Redis helpers in `src/app/lib/redis.ts` are used broadly by models and API handlers.
- Real-time path: socket.io client lifecycle in `src/app/lib/socket.ts`, initialized by `src/app/providers/webSocket/webSocketProvider.tsx`.

## Request and Render Pipeline

1. `src/middleware.ts` applies locale routing (except excluded paths like `/api`) and sets request headers (`x-pathname`, `viewport`).
2. `src/app/[locale]/layout.tsx` validates locale, loads messages from `src/messages`, resolves whitelabel config via `getSiteDetail()`, and mounts shared providers/header/footer.
3. Route page files (`src/app/[locale]/**/page.tsx`) fetch server-side data through models/libs and render route-specific client/server components.

## Domain Layers

- **Route/API entrypoints**
  - Localized pages: `src/app/[locale]/**/page.tsx`
  - API routes: `src/app/api/**/route.ts`
- **Application logic**
  - `src/app/model/*Model.ts` aggregates DAO calls, caching, and business rules.
- **Persistence**
  - `src/app/dao/*DAO.ts` executes SQL, typically through `DAO` base class in `src/app/dao/dao.ts`.
  - DB pools are created in `src/app/dao/database.ts` from `src/app/conf/database`.
- **Cross-cutting libs**
  - `src/app/lib/auth.ts`, `src/app/lib/whitelabel.ts`, `src/app/lib/redis.ts`, `src/app/lib/navigation.ts`.

## Core Flows Anchored in Code

- Home performer listing:
  - `src/app/[locale]/home/page.tsx` -> `ActiveSessionModel.getOnlinePerformers()` -> `ActiveSessionDAO.getOnlinePerformers()`.
- Preview performer details:
  - `src/app/[locale]/preview/[performerName]/page.tsx` -> `PerformerModel.getPerformerInfo()` -> `PerformerDAO` (+ related DAOs for comments/ranking/images/contact).
- Favorite update:
  - UI/server action (`src/app/[locale]/preview/[performerName]/action.ts`) -> `ContactModel.updateFavorite()` -> `ContactDAO` (MASTER) + Redis invalidation.
- Login with token:
  - `src/app/components/login/login.tsx` -> `src/app/[locale]/login/action.tsx#loginWithToken` -> `finalizeUserAuthentication()` -> `setVauthCookie`/`setNetiA`.

## Configuration Boundaries

- Routing and locales: `src/app/conf/routing.ts`, `src/i18n.ts`, `next.config.js` rewrites.
- Domain constants (user types, limits, categories, origins): `src/app/conf/config.ts`.
- Site detail/whitelabel defaults: `src/app/conf/siteDetail.ts`.

## Where to Go Next

- Agent-oriented map and flows live in `doc/ai/index.md`.
