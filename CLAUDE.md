
# CuseCollab

## Project Overview

CuseCollab is an event planning and collaboration discovery tool for Syracuse University student organizations.

The main users are student organization e-board members who want to find potential collaborators, identify similar campus events, and discover gaps in campus programming.

Keep the application simple enough for students to use without training.

## Tech Stack

- Frontend and server: Next.js App Router with TypeScript
- Database: Supabase PostgreSQL
- Application directory: `web/`
- Project documentation: `docs/`

Architecture decisions are documented in `docs/decisions/001-nextjs-supabase.md`.

Do not introduce another frontend framework or a separate backend service such as FastAPI. Use Next.js for application and server logic.

## Development Commands

Run these commands from `web/`:

- `npm run dev` — Start the development server
- `npm run build` — Build the application
- `npm run start` — Run the production build
- `npm run lint` — Check code quality
- `npm test` — Run the Jest test suite (added in D11; see `docs/test-plan.md`
  for what each test actually checks)

Before writing Next.js-specific code, consult `web/node_modules/next/dist/docs/` because the project uses Next.js 16.

Preserve existing Next.js configuration, including `cacheComponents` and `partialPrefetching`, unless changes are specifically required.

**Known quirk on a genuinely fresh `git clone` (found during D12):** the
first one or two runs of `npm run dev`, and the first run of
`npm run build`, can fail with a Next.js "known security vulnerability"
notice tied to the currently-pinned `next` version, even though the app
itself is fine — it's Next's own one-time security gate, not a real
failure. Retrying the same command gets past it. Don't treat this as a
broken app; don't silently "fix" it by upgrading Next either, without
checking with the user first.

## Current Implementation Status

- The Next.js application has been initialized.
- Supabase is the selected database but has not been connected yet (see
  `docs/decisions/002-no-external-database-before-demo.md` for why this is
  a deliberate decision, not just not-done-yet).
- No Supabase client, environment variables, or database schema have been implemented.
- The organization and event database tables are planned but their exact fields are not finalized.
- As of 2026-12-10, `web/lib/dataset/organizations.ts` and `events.ts`
  contain real, sourced data (20 Syracuse organizations — including Greek
  life councils/chapters across IFC, Panhellenic, NPHC, NALFO, and MGC —
  and 4 dated events, each with a `sourceUrl`/`sourceName`/`verifiedDate`)
  — a small, honestly-labeled real subset, not a comprehensive directory
  and not a real database.
- As of 2026-12-10 (Stage 2), `web/lib/recommendation-engine.ts` uses
  weighted tag relevance (each tag weighted by how many organizations/
  events share it, recomputed live from the dataset) with a documented
  minimum relevance score, instead of raw substring tag-overlap counting.
  See the file's top comment and `docs/02-prd.md` §13 item 10 for why
  (two real false-positive bugs found against the live dataset) and
  `docs/test-plan.md` for the before/after test coverage.
- As of 2026-12-11 (Stage 3), FR-14 is implemented: `web/lib/date-utils.ts`
  provides a small, deterministic timeframe parser (explicit-year formats
  only, real-calendar validation) and timezone-safe date helpers (`Date`
  objects are never compared/stored — everything is plain `YYYY-MM-DD`
  string/integer arithmetic once a date is known). `findSimilarEvents`
  computes each event's past/upcoming status fresh every call and uses
  academic-year membership only as a sort tiebreaker after topic
  relevance. See `docs/02-prd.md` §7.3 FR-14 and §13 item 11.
- As of 2026-12-11 (Stage 4), US-04/FR-16/FR-20/FR-21 (Programming Gaps)
  are implemented via `findProgrammingGaps` in
  `web/lib/recommendation-engine.ts`: a **dataset-wide** (not
  query-scoped) comparison of event topic tags against a manually curated
  eligible-themes allowlist (`GAP_ANALYSIS_ELIGIBLE_THEMES` — excludes
  generic format/audience tags like "social"/"community" so they can't
  count as a "theme" just because they're common), gated by two named,
  documented, conservative thresholds (`MIN_EVENTS_PER_GAP_THEME`,
  `MIN_QUALIFYING_GAP_THEMES`). Insufficient-data (too few qualifying
  themes) and no-clear-difference (enough qualifying themes, but tied) are
  distinct, separately tested outcomes — never collapsed into one message.
  Displayed in the UI as "Programming coverage". See `docs/02-prd.md` §7.4
  FR-16/FR-21 amendments and §13 item 3, and
  `web/lib/__tests__/recommendation-engine.gap.test.ts`.

Do not treat planned features or database fields as already implemented.

## Researching real Syracuse data (read this before trying again)

- **'Cuse Activities (syracuse.campuslabs.com/engage) requires an SU
  NetID login to browse at all.** A direct, unauthenticated fetch returns
  essentially no content. It is Syracuse's authoritative, comprehensive
  RSO directory, but it is not a public source — do not scrape it, log
  into it on the user's behalf, or guess at what it might contain.
- **What *does* work as a public source:** individual SU News articles
  (news.syr.edu) profiling named organizations, and individual
  events.syracuse.edu event pages, which give real names, dates,
  locations, and organizer links (e.g. a direct cuseactivities.syr.edu
  link confirming a named org is real) without requiring login.
  experience.syracuse.edu/the-peel (the weekly "What's Happening This
  Week" roundup) is a live, current page useful for finding genuinely
  upcoming, not just past, named events.
- **What doesn't work:** the generic events.syracuse.edu calendar list
  pages for a whole department/category (e.g. "recognized student
  organizations calendar") are often empty or JS-rendered client-side —
  a plain fetch won't see events loaded that way. Individual event pages
  (one per event) do work.
- When sourcing real data, record `sourceUrl`, `sourceName`, and
  `verifiedDate` on every record, and leave a fact out entirely rather
  than guess it (e.g., an ambiguous year in a source) — see how
  `organizations.ts`/`events.ts` do this.

## Recommendation System

Use a rule-based, deterministic matching approach.

Do not introduce machine learning, embeddings, or external AI recommendation services unless the architecture decision is explicitly revised.

Recommendations must follow these rules:

- Only recommend organizations and events from the available dataset.
- Never invent organizations, events, or missing information.
- Exclude the organization or organizations planning the event from collaborator recommendations.
- Every recommendation must explain why it matched.
- Show a useful no-match message when no suitable results exist.

Prioritize explainable and testable recommendations.

## Event and Date Rules

The academic year runs from August 1 through July 31.

For prioritizing similar events:
- Use the user's preferred timeframe when provided.
- Otherwise, use the current session date as the reference.
- Do not automatically use an event's stored date as the reference date.

Do not invent thresholds for deciding when there is insufficient data to identify programming gaps. That threshold has not been finalized.

## Project Scope

CuseCollab supports event planning, collaboration discovery, and identifying opportunities for campus programming.

Do not add:
- Room reservation features
- Budget management
- Automatic messaging to organizations
- Student organization management systems

CuseCollab complements Cuse Activities rather than replacing it.

Do not introduce features outside the agreed scope without checking first.

- Do not add user accounts, login, or authentication features.
- Do not implement saved sessions or persistent user planning sessions.
- Do not allow users to create or edit student organization records. Organization information should come from the existing dataset.

## Requirements and Design

Read `docs/02-prd.md` before implementing or changing features.

- The PRD takes priority over `docs/backlog.md` when they disagree.
- Follow the existing architecture in `docs/03-architecture.md`.
- Use `docs/design/prototype/` as the reference for screen layouts, result explanations, and empty-state messages.
- Preserve the planned no-match behavior instead of inventing replacement results.
- Filtering (US-08) is a Could Have feature and is not required for the MVP.

Do not treat unfinished planning documents as finalized product decisions.

## Development Guidelines

- Keep application code in `web/`.
- Reuse the existing Next.js App Router structure.
- Check the PRD and architecture before making significant changes.
- Avoid adding dependencies or infrastructure without a clear requirement.
- Do not make unrelated changes to the project.
- If a product decision is unresolved, identify the open question instead of inventing a requirement.

## Before Finishing a Task

- Check that the implementation matches the PRD.
- Run `npm run lint` and `npm run build` from `web/` when applicable.
- Do not claim tests passed when no test framework is configured.
- Check that recommendations follow the dataset and matching rules.
- Explain which files changed, what was implemented, and any remaining issues.
