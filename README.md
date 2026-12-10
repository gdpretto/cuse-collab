# CuseCollab

CuseCollab is a capstone project for IST300. It helps Syracuse University
student organization e-board members describe an event they're planning
and get back potential collaborator organizations and similar campus
events, with a plain-language explanation for every result — drawn only
from a defined dataset, never invented.

## Current status (CP-M4)

**Implemented and tested:**
- A planning-session form: select one or more planning organizations
  (controlled list, not free text), enter a required event
  description/goal/audience, optional timeframe, no account needed.
- **(Amendment 2026-11-29, PRD FR-1b/FR-1c)** If your organization isn't in
  the sample dataset, you can type its name for that planning session
  only — this does not create an account and does not add, verify, or
  register the organization anywhere. If the typed name matches a dataset
  organization, that organization is excluded from the session's own
  collaborator results, the same as selecting it from the list would be.
- Missing-field validation that names exactly which fields are missing.
- Deterministic, rule-based **collaborator recommendations**, excluding
  the planning organization(s) themselves. Each explanation is grounded in
  the organization's actual mission text plus the concrete shared
  topic/audience, not just a bare list of matched keywords.
- Deterministic **similar-event recommendations**, using the same
  topic/audience matching (never matched on date alone), showing the
  hosting organization, event date, a dynamically computed past/upcoming
  status, and a link to the event's cited source.
- A preferred timeframe (optional free text) is parsed deterministically
  into an exact date when unambiguous (e.g. "December 11, 2026"); a vague
  or invalid timeframe falls back to the current date and the student is
  told so plainly, rather than guessing a date. Academic-year
  prioritization (FR-14) ranks by this reference date, but only as a
  tiebreaker — topic relevance always comes first.
- Honest "no match found" messages instead of fabricated results when
  nothing in the dataset is relevant.
- A deterministic **"Programming coverage" snapshot** (US-04): a
  dataset-wide (not query-scoped) comparison of how often each documented
  event theme appears, using an explicit, curated list of themes (generic
  tags like "social"/"community" are deliberately excluded so they can't
  count as a "theme" just by being common) and a conservative, documented
  minimum-data threshold. Insufficient data and "no clear difference found
  yet" are shown as distinct, honest outcomes — today's real 4-event
  dataset currently shows "no clear difference" (psychology and wellness
  are tied at 2 events each), never a fabricated gap claim.
- A summary of the submitted event idea at the top of the results, with a
  one-click "Copy summary" button (plain `navigator.clipboard`, no new
  dependency).
- A visible "sample data" disclaimer on the planning form itself, not just
  in this README.

**Not implemented this milestone (see `docs/test-plan.md` for the full,
acceptance-criteria-level breakdown):**
- Vague-input detection (FR-4b) — a documented, intentional simplification.
  (FR-14's academic-year prioritization was implemented 2026-12-11, and
  US-04's programming-coverage snapshot was implemented 2026-12-11; see
  above.)
- Supabase / a real database — a deliberate decision, not an oversight;
  see `docs/decisions/002-no-external-database-before-demo.md`. Nothing is
  persisted; every planning session is computed fresh from the dataset
  files and nothing is saved afterward, which is also a PRD requirement
  (no saved sessions).

**Important — dataset (updated 2026-12-10):** `web/lib/dataset/organizations.ts`
and `events.ts` now contain **20 real, named Syracuse organizations and 4
real, dated events**, spanning technology, community service, professional
development, recreation, leadership, campus governance, and Greek life —
including IFC and Panhellenic (governance councils) and individual
chapters from NPHC, NALFO, and MGC, each with its own distinct, real
mission (not treated as interchangeable just because they're Greek-letter
organizations).
Every record carries a `sourceUrl`/`sourceName`/`verifiedDate` citation to
a public Syracuse University source (SU News, experience.syracuse.edu,
events.syracuse.edu). This is **not comprehensive** — 'Cuse Activities,
Syracuse's authoritative RSO directory, requires an SU NetID login and is
not public, so it was not scraped or guessed from; see
`docs/02-prd.md` §13 (items 1 and 9) for the full finding. Where
information couldn't be verified, it was left out rather than guessed.

There is also a separate `/event-plans` feature (create/view/edit/delete
"event plans") — that's an IST300 D08 CRUD-assignment exercise, explicitly
**not** part of CuseCollab's product scope (see `docs/backlog.md`,
`docs/02-prd.md`). It's left in the repo, tested, and working, and still
reachable directly at `/event-plans`, but it's no longer linked from the
homepage — the planning-session flow is the only thing on the main page
now, and is what this milestone should be evaluated against.

## Running from a clean clone

Requires Node.js and npm. Verified against Node v24; `web/package.json`
does not pin an `engines` field, so an older LTS Node version may also
work but hasn't been tested here.

```bash
git clone <this-repo-url>
cd cuse-collab/web
npm install
npm run dev
```

Then open <http://localhost:3000>.

No environment variables are required — see `web/.env.example`.

### Other commands (run from `web/`)

- `npm run build` — production build
- `npm run start` — run the production build
- `npm run lint` — ESLint
- `npm test` — Jest test suite (see `docs/test-plan.md` for what each test
  actually checks against the PRD's acceptance criteria)

## Documentation

- Product requirements: `docs/02-prd.md`
- Backlog / user stories: `docs/backlog.md`
- Architecture: `docs/03-architecture.md`
- Test plan (acceptance criteria → tests): `docs/test-plan.md`
- Design prototype (reference for screen layout and copy):
  `docs/design/prototype/`

## Tech stack

Next.js (App Router) + TypeScript, deployed as a single application in
`web/`. No separate backend service. See
`docs/decisions/001-nextjs-supabase.md` for the architecture decision
record.
