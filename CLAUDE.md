# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

Interview-practice app (technical and behavioral questions, with tips for answering them). The README is in Spanish. The app is still the bare `create-next-app` scaffold: `app/page.tsx` and the `app/layout.tsx` metadata are placeholders.

## Commands

- `npm run dev`: dev server (Turbopack). Running it rewrites the generated blocks in `AGENTS.md`.
- `npm run build` / `npm start`: production build and serve.
- `npm run lint`: ESLint 10 flat config (`eslint.config.mjs`, next core-web-vitals + typescript).
- Type-check: `npx tsc --noEmit`.
- No test framework is set up yet.

## Stack and config notes

- Next.js 16.5.1 with the App Router (`app/`), React 19.3, TypeScript strict. The import alias `@/*` maps to the repo root.
- `next.config.ts` turns on `cacheComponents`, `partialPrefetching` and `experimental.agentFeedback`. Those change data-fetching and caching semantics, so check `node_modules/next/dist/docs/` before writing data fetching, caching or route code.
- Tailwind CSS v4: CSS-first config (`@import "tailwindcss"` and `@theme inline` in `app/globals.css`, no `tailwind.config`). It's loaded through a Turbopack rule (`@tailwindcss/turbopack`), not PostCSS.
- Layouts use the global `LayoutProps<"/">` / `PageProps` type helpers that Next generates, not hand-written prop types.

## Workflow: spec-driven development

Project skills in `.claude/skills/` (mirrored in `.agents/skills/`, locked in `skills-lock.json`):
- `/spec <description>`: asks clarifying questions, then writes `specs/NN-slug.md` in `Draft` state from `.claude/skills/spec/template.md`. It writes no code.
- `/spec-impl NN-slug`: runs only when the spec's state means "Approved". It creates branch `spec-NN-slug` and implements the plan one step at a time, pausing for review after each step. `specs/.spec-config.yml` controls `AutoCreateBranch` (default true) and `AutoCommitSteps` (default false).
- Only the human moves a spec to Approved. `/spec-impl` needs a git repo, and this directory isn't one yet (`git init` first).

## Skills

Usa siempre /frontend-design para diseñar cualquier cambio de UI.
