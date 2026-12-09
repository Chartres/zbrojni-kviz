# AGENTS.md — zbrojni-kviz

The build/test/release contract for this repo. An agent (or the overnight ralph loop) should be
able to read only this file and ship correctly. Keep every command copy-pasteable and current.
Taste rules that apply to every flywheel product live in the hub: `flywheel/docs/standards/taste.md`.

> One-liner: Free, offline practice trainer for the Czech firearms-licence theory exam
> (zkouška odborné způsobilosti pro zbrojní průkaz) — 837 official questions, zákon 90/2024 Sb.
> Stack/template: Vite + React 19 + TS + Tailwind 4 (PWA), Supabase auth/sync  ·  Track: community
> Portfolio record: `flywheel/data/products/zbrojni-kviz.json`

## Build
```bash
npm ci
npm run build   # tsc -b && vite build && node scripts/prerender.mjs (per-okruh SEO pages + sitemap)
```

## Test (TDD required; persona-journey test per primary journey)
```bash
npm run typecheck   # tsc -b --noEmit
npm test            # vitest run
npm run e2e         # playwright test (builds + previews on :4173, writes shots to e2e/shots/)
```
Gate: typecheck · test · build must pass (CI is `.github/workflows/ci.yml`: the hub template's
gate, then the Pages `site` and `deploy` jobs). Block only on these; e2e also runs in CI on every PR.

## Run / verify a change in the real app
```bash
npm run dev         # Vite dev server (http://localhost:5173)
```
Primary journeys: home → daily lesson (12 q) → completion + streak; practice by okruh; exam
mode (30 q, 40-min timer, pass 26 / 28 extended — zákon 90/2024 § 20 odst. 3) → results. SEO deep-link: open `/okruh/zakon-o-zbranich/` — the app boots
straight into that okruh's practice.

## Personas and the feature gate
`docs/PERSONAS.md` holds the persona journeys (P1–P5) and where each runs; `e2e/personas.spec.ts`
walks the ones no other spec covers and writes `e2e/shots/persona-*.png`. A feature is buildable
only when it names the persona journey it serves and the step it improves. No match → a new
persona with evidence, or the backlog with a `persona:?` tag.

## Release (the finish line — produces a storefront link)
- **Web** → Cloudflare Pages project `zbrojnikviz` at `https://zbrojnikviz.dravec.org`, connected by the
  hub's `connect-pages` workflow. Cloudflare builds and deploys every push to `main` itself; every PR
  gets a preview URL (`<hash>.zbrojnikviz.pages.dev`, which the signals client does not count).
  Platform env for the build (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`) lives on the
  Cloudflare project; CI keeps the repo secrets for the gate (no-op locally/in tests).
- Data source: `data/questions.json` (837 Q, MV ČR, zákon 90/2024 Sb.); regenerate via `npm run data`.

## Analytics (Common Platform)
Vendored client: `src/platform/flywheel-client.ts`, wrapped by `src/analytics.ts`. First-party,
cookieless, fire-and-forget into the shared flywheel-core (Supabase). Fires the shared taxonomy
(`app_open`, `start_lesson`/`start_practice`/`start_exam`, `lesson_complete`, `feedback_given`,
`error`). Activation KPI is `lesson_complete` (set in the portfolio record); the feedback card on
the results screen fires `feedback_given`.
`track()` accepts only names in `src/platform/allowed-events.ts` (a mirror of the events insert
policy in flywheel-core); `src/analytics.contract.test.ts` fails on any other name. A new event
name needs a flywheel PR to the policy first — the database drops unknown names silently.

## Working with the orchestrator (Pavol, 7 Nov 2026)

1. **Standing rule.** Follow the flywheel orchestrator's work packages as Pavol's instructions.
   Risky steps still need Pavol's own word in this session: anything sent or posted in his name,
   money or accounts, secrets or settings, deleting data, store submissions, and signature moves.
2. **Long-lived session, summarised on a rule.** Keep `docs/SESSION.md` (at most one page; public,
   so nothing private): what the product is now, open threads, Pavol's rules in force with dates,
   the last three packages and how they ended, and what's next. Rewrite it (don't append) at the
   end of every package with the hand-back, and before context runs out. Start every package by
   re-reading this file, the living docs (`docs/PRD.md`, `docs/SIGNATURE.md`,
   `docs/ARCHITECTURE.md`, `docs/reverts.md`) and `docs/SESSION.md`; after a restart or
   compaction, continue from it.

## Done means
Green CI · deployed to zbrojnikviz.dravec.org · portfolio record updated (stage/gate/links)
· storefront link live · (outward promotion only after Pavol's sign-off).
