# Repository Map

See also: `index.md`, `flows.md`, `entrypoints.md`.

## Top Level

- `src/` - app code, APIs, models, DAOs, providers, shared libs.
- `public/` - static assets (images/fonts/etc).
- `doc/` - ad-hoc project docs/plans; `doc/ai/` is the agent navigation set.
- `plans/` - implementation plans and outcomes for specific tasks.
- `config/` - deploy/runtime configs outside `src` (Capistrano, etc).
- `next.config.js` - Next.js rewrites/redirects and runtime config.
- `AGENTS.md` - agent execution rules for this repo.
- `ARCHITECTURE.md` - high-level architecture summary.

## Application Code (`src`)

- `src/middleware.ts`
  - locale middleware (`next-intl`) and request header enrichment (`x-pathname`, `viewport`).
- `src/i18n.ts`
  - message loading and fallback locale logic.
- `src/messages/*.json`
  - translation bundles used by `next-intl`.
- `src/types/*.ts`
  - shared TypeScript contracts used across pages/models/DAOs.

## App Router (`src/app`)

- `src/app/[locale]/`
  - localized route tree (`home`, `preview`, `member`, `login`, etc).
  - `layout.tsx` is the shared locale layout and provider root.
- `src/app/api/**/route.ts`
  - server route handlers (contact/favorite, performer info, active session, site detail, timesale, comments).
- `src/app/components/`
  - shared UI building blocks (header/footer/meta/login/etc).
- `src/app/providers/`
  - React context providers (`LoginProvider`, `WebSocketProvider`, campaign/filter/notification contexts).
- `src/app/conf/`
  - constants and routing config (`config.ts`, `routing.ts`, `siteDetail.ts`, etc).
- `src/app/lib/`
  - cross-cutting server/client utilities (auth, redis, navigation, whitelabel, socket, util).
- `src/app/model/`
  - domain services/business logic and cache orchestration.
- `src/app/dao/`
  - SQL access layer and DB pooling.
- `src/app/util/`
  - helper utilities (validation, API helpers, formatters, cache helpers).

## Data and Caching Layers

- `src/app/dao/database.ts` - MySQL pool creation (`mysql2/promise`) from env-backed config.
- `src/app/dao/dao.ts` - base DAO class with `query/select/insert/update` and transactions.
- `src/app/lib/redis.ts` - shared Redis get/set/del/NX helpers used by models and API routes.

## Most Touched Product Areas

- Preview flow: `src/app/[locale]/preview/[performerName]/`.
- Home list/filter flow: `src/app/[locale]/home/`.
- Member flow pages: `src/app/[locale]/member/**`.
- API flow surface: `src/app/api/**`.
