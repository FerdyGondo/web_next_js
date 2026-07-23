# What To Ignore First

Use this to reduce noise during initial agent exploration.

## Usually Low-Signal for Product Logic

- `node_modules/` - dependency source, not repo-owned behavior.
- `logs/` and `log/` - runtime output, not implementation source.
- `reports/` - generated review/output artifacts.
- `plans/` and many `doc/*.plan.md` files - historical planning context; useful only when tracking a specific ticket/decision.

## Potentially Outdated Guidance

- Parts of `README.md` still reference older Next.js patterns (for example `pages/api` wording). Prefer current code in `src/app/api`.

## Generated or Static Asset Areas

- `public/` assets are important for runtime UI, but usually not where behavior bugs are fixed unless issue is asset-related.
- Font/CSS vendor assets under `public/` and external libraries are not first-stop debugging targets.

## Deprioritize Unless Task Demands It

- `docker/`, `docker-compose.yml`, `Capfile` - deployment/runtime infrastructure, not daily feature logic.
- `postcss.config.js`, `tailwind.config.js` - styling/tooling config; inspect only when style build behavior is relevant.

## Keep In Scope Even If Large

Do not ignore these despite size:

- `src/app/[locale]/preview/[performerName]/previewContent.tsx`
- `src/app/[locale]/home/home.tsx`
- `src/app/lib/util.ts`
- `src/app/model/*`, `src/app/dao/*`

These files frequently contain active business behavior.
