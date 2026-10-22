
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

There is currently no configured test script or testing framework. Do not assume tests already exist or report that they passed.

Before writing Next.js-specific code, consult `web/node_modules/next/dist/docs/` because the project uses Next.js 16.

Preserve existing Next.js configuration, including `cacheComponents` and `partialPrefetching`, unless changes are specifically required.

## Current Implementation Status

- The Next.js application has been initialized.
- Supabase is the selected database but has not been connected yet.
- No Supabase client, environment variables, or database schema have been implemented.
- The organization and event database tables are planned but their exact fields are not finalized.

Do not treat planned features or database fields as already implemented.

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
