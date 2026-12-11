# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

Interview-practice app: the user picks a job offer, configures a session and answers 4-option questions; every answer shows an explanation. The README is in Spanish; the UI and question content are in English. No backend, DB or persistence: session state lives in memory in a client component.

Structure:
- `app/page.tsx`: home, one card per job bank. `app/practice/[job]/page.tsx`: server route that resolves the bank by slug (`notFound()` on unknown slug, `generateStaticParams` over all banks) and renders `<Practice>`.
- `components/quiz/`: `practice.tsx` (phase state machine: setup, question, summary), `setup-form.tsx`, `question-card.tsx` (keyboard shortcuts `1`-`4`, `A`-`D`, `Enter`), `session-summary.tsx`.
- `lib/quiz/types.ts`: data model. `lib/quiz/session.ts`: `filterQuestions`, `buildSession` (shuffles questions and options; call it from event handlers, never during render), `summarize`. `lib/quiz/banks.ts`: registry and load-time `validateBank()`.
- `data/jobs/<slug>.json`: one question bank per job offer, written by Claude from the posting (not generated at runtime). Current bank: Sumo Logic Frontend SE II, 45 questions, 8 topics. To add one: create the JSON, then import it and add it to `rawBanks` in `lib/quiz/banks.ts`.
- `specs/01-mvp-quiz-entrevistas.md`: the implemented MVP spec. `references/`: visual references (mechanics only, not aesthetics).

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
