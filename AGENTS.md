# AGENTS.md

This file gives coding agents the minimum project context needed to work safely in `vchat_web_nextjs`.

## Project Summary

- Framework: Next.js 15
- Language: TypeScript
- UI: React 19, SCSS, Tailwind, daisyUI
- App type: multilingual web app with preview/chat flows and API routes under `src/app`

## Working Directory

- Project root: `/Users/rmcduffie/Documents/VVV/vchat_web_nextjs`

Run all project commands from this directory unless a task explicitly requires otherwise.

## Common Commands

```bash
npm run dev
npm run build
npx eslint <file-or-dir>
git status --short
```

Notes:

- `npm run dev` starts Next.js dev server.
- `npm run build` is used by commit hooks and is a meaningful validation step here.
- This repo uses `lint-staged`, `husky`, and `commitlint`.
- Husky hooks source `.husky/common.sh` for GUI Git clients; if `npx` is still missing, use a per-machine `~/.config/husky/init.sh` (see `doc/ai/conventions.md`).

## Commit Rules

- Use conventional commit messages.
- Example: `feat: move chat button into preview video`
- A non-conventional message will fail the `commit-msg` hook.
- After committing a branch and pushing it, rerun `npm run dev`.

## Project Structure

- `src/app/`: application routes, API handlers, page components
- `src/app/[locale]/`: localized routes
- `src/app/[locale]/preview/[performerName]/`: preview page flow and related UI
- `src/app/components/`: shared app components
- `src/messages/`: translation JSON files
- `public/`: static assets
- `config/`, `next.config.js`, `tailwind.config.js`, `tsconfig.json`: runtime and build configuration

## Agent Navigation Docs

- Start at `doc/ai/index.md` for agent-oriented repository navigation.
- Supporting docs:
  - `doc/ai/repo_map.md`
  - `doc/ai/flows.md`
  - `doc/ai/interfaces.md`
  - `doc/ai/entrypoints.md`
  - `doc/ai/conventions.md`
  - `doc/ai/ignore.md`

## Environment Notes

- Local development expects `.env.local`.
- The app may log warnings about multiple `package-lock.json` files and inferred workspace root.
- Existing local environments may set `NODE_TLS_REJECT_UNAUTHORIZED=0`; do not introduce new TLS-bypass behavior unless required by existing project patterns.

## Style and Safety Guidelines

- Prefer targeted changes over broad refactors.
- Preserve existing patterns in route components and SCSS unless the task requires redesign.
- When moving UI between components, clean up unused props/imports at the old call site.
- Check related translation keys when changing user-facing labels.
- Avoid destructive git operations unless explicitly requested.

## Validation Expectations

For small UI/code changes, prefer:

```bash
npx eslint <affected-files>
```

For larger changes or before commit, prefer:

```bash
npm run build
```

## Known Repo Behaviors

- Pre-commit hooks may run formatting, ESLint, and a full production build.
- Commit failures with `npx: command not found` usually mean Node is not on `PATH` in a GUI Git client; see `doc/ai/conventions.md` (Commit/Lint Hooks).
- Preview page work commonly touches:
  - `previewContent.tsx`
  - `PreviewVideo.tsx`
  - `Links.tsx`
  - `preview.scss`
- Static assets used by preview UI belong under `public/img/`.
