# Repository Conventions

See also: `interfaces.md`, `ignore.md`.

## Naming and File Organization

- Route handlers: `src/app/api/**/route.ts`.
- Route pages: `src/app/[locale]/**/page.tsx`.
- Model layer classes: `*Model.ts` in `src/app/model`.
- DAO layer classes: `*DAO.ts` in `src/app/dao`.
- Shared libs: `src/app/lib/*`.
- Smaller helpers: `src/app/util/*`.

## Locale and Navigation

- Locale-aware routing is centralized through:
  - `src/middleware.ts`
  - `src/app/conf/routing.ts`
  - `src/app/lib/navigation.ts`
- Prefer using `redirect` from `src/app/lib/navigation.ts` rather than direct framework imports in app code.

## Auth and User State

- Unauthenticated state is commonly represented as empty object `{}` from `getUser()`.
- Auth-sensitive paths typically check `Object.keys(loginUser).length > 0`.

## Caching Patterns

- Redis is used aggressively in model and API layers.
- Typical pattern:
  1. read cache
  2. query DB on miss
  3. write cache
  4. invalidate related keys on mutation
- Cache key naming commonly embeds entity + id/name (`performerInfo_<name>`, `FAVORITE_*`, etc).

## Data Layer Pattern

- Models hold business logic and combine several DAOs.
- DAOs focus on SQL and table-specific operations.
- Writes generally use `MASTER` DB DAOs; reads often use `SLAVE`.

## API Handler Pattern

- Parse request params/body.
- Validate required fields and user auth when needed.
- Delegate domain work to model classes.
- Return `Response(JSON.stringify(...))`.
- Some routes apply strict CORS allowlist via `ORIGIN`.

## Styling/UI

- Mixed styling stack: SCSS + Tailwind + daisyUI.
- Route-specific styles often sit next to route components (for example `home.scss`, `preview.scss`).

## Commit/Lint Hooks

- `husky` + `lint-staged` + `commitlint` are active.
- Conventional commit messages are required by hook.
- Build checks (`npm run build`) are meaningful in this repo.
- Hooks source `.husky/common.sh` so `npx`/`npm` work from GUI Git clients (for example SourceTree) that use a minimal `PATH`.
- `.husky/common.sh` covers common Node installs on macOS, Windows, and Linux/WSL (nvm, Homebrew, fnm, volta, standard installer paths).
- If a commit still fails with `npx: command not found`, create a per-machine Husky init file (not committed):
  - macOS/Linux: `~/.config/husky/init.sh`
  - Windows: `C:\Users\<you>\.config\husky\init.sh`
- Example for nvm users:

```sh
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"
```

- See [Husky: Node version managers and GUIs](https://typicode.github.io/husky/how-to.html#node-version-managers-and-guis).
