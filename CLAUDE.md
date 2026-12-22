# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

Interview-practice app: the user picks a job offer, configures a session and answers 4-option questions; every answer shows an explanation. The README is in Spanish. The UI and all question content are bilingual (English and neutral Latin American Spanish): every new string needs both. No backend or DB: session state lives in memory in a client component, and the only thing persisted is the chosen language (`localStorage`).

Structure:
- `app/page.tsx`: home, passes a summary of each bank to `components/home.tsx` (one card per bank). `app/not-found.tsx`: translated 404. `app/practice/[job]/page.tsx`: server route that resolves the bank by slug (`notFound()` on unknown slug, `generateStaticParams` over all banks) and renders `<Practice>`.
- `components/quiz/`: `practice.tsx` (phase state machine: setup, question, summary), `setup-form.tsx`, `question-card.tsx` (keyboard shortcuts `1`-`4`, `A`-`D`, `Enter`), `session-summary.tsx`.
- `lib/i18n/`: `locales.ts` (`Locale`, `LocalizedText`), `messages.ts` (UI strings; `es` is typed against `en`, so a missing key breaks `tsc`). `components/i18n/`: `locale-provider.tsx` (`useLocale()` returns `locale`, `setLocale`, `t`; resolved on the client, the static HTML is always English) and `language-switcher.tsx` (flags, mounted in the root layout). No i18n library and no locale routes.
- `lib/quiz/types.ts`: data model. `lib/quiz/session.ts`: `filterQuestions`, `buildSession` (shuffles questions and options; call it from event handlers, never during render), `summarize`. `lib/quiz/banks.ts`: registry and load-time `validateBank()` (fails the build if a translatable field lacks `en` or `es`). `lib/quiz/verdict.ts`: `stripVerdict` for the "Correct."/"Correcto." prefix of `why`.
- `data/jobs/<slug>.json`: one question bank per job offer, written by Claude from the posting (not generated at runtime). Title, topic labels, prompts, options, `why` and explanations are `{ "en", "es" }`; `code` is not translated. `why` starts with "Correct."/"Incorrect." and "Correcto."/"Incorrecto.". Current banks: Sumo Logic Frontend SE II (45 questions, 8 topics), INEC IT Project Manager, concurso 246-2026 (`inec-gestor-proyectos-informaticos`, 45 questions, 7 topics, 60% management), Publicis Re:Sources AI Engineer (`publicis-resources-ai-engineer`, 60 questions, 10 topics, weighted toward AI) and Publicis technical interview, stage 2 (`publicis-resources-ai-engineer-tecnica`, 36 questions, 6 topics, intermediate and advanced only). To add one: create the JSON, then import it and add it to `rawBanks` in `lib/quiz/banks.ts`.
- `docs/guia-publicis-etapa-2/`: study guide in Spanish for the Publicis technical interview (plan, concepts, live coding, system design, mock interviews). Not rendered by the app; `00-plan.md` links to anchors in the topic files.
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
