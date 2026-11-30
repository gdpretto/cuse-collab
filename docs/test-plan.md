# CuseCollab MVP Test Plan (CP-M4)

Maps the MVP acceptance criteria in `docs/02-prd.md` §8 to the automated
tests that check them. Only user stories with real, working code are
listed — a row here means the behavior actually exists and is tested, not
that it's planned.

Test files:
- `web/lib/__tests__/recommendation-engine.test.ts`
- `web/app/api/planning-sessions/__tests__/route.test.ts`

Run with `npm test` from `web/`.

## US-01 — Start a Planning Session (Must)

| Acceptance criterion | Covered by |
|---|---|
| Select one or more planning organizations from the dataset (controlled, not free text) | `validatePlanningSession` — "accepts multiple planning organizations"; UI renders a fixed checkbox list, no free-text org field exists |
| Enter event description, goal, and intended audience | `validatePlanningSession` — "passes with all required fields present" |
| Optionally enter a preferred timeframe | Form field is optional; no validation requires it (not separately asserted — there's nothing to fail) |
| Submit without creating an account | `route.test.ts` — "submits without any credentials"; there is no login/account code anywhere in the app to bypass |
| If org/description/goal/audience missing, identify exactly which fields are missing, no recommendations generated | `validatePlanningSession` — blank-field cases (`it.each`); `route.test.ts` — "rejects a request missing required fields and names each one" |
| Whitespace-only required field treated as missing | `validatePlanningSession` — "treats a whitespace-only field as missing" |
| If the user's organization isn't in the dataset, state that clearly and don't substitute | **Not automated.** Implemented as a client-side "My organization isn't listed" checkbox in `PlanningSessionForm.tsx` that shows the required message. Manually verified in the browser; not covered by Jest because it never calls the server. |

## US-02 — Find Potential Collaborators (Must)

| Acceptance criterion | Covered by |
|---|---|
| Returns organizations from the dataset relevant to the event | `findCollaborators` — "finds organizations with a concrete topic overlap" |
| Planning organization(s) never appear in their own results | `findCollaborators` — "excludes the planning organization(s) from its own recommendations" |
| Each result includes name, available info, and an explanation citing a concrete characteristic | `findCollaborators` — "every match includes an explanation citing a concrete matched characteristic" |
| Never claims an organization has agreed to collaborate | `findCollaborators` — "never implies a recommended organization has agreed to collaborate" |
| No fabricated results when nothing matches | `findCollaborators` — "returns a clear no-match message instead of fabricating a result"; `route.test.ts` — "returns explicit no-match messages" |

## US-03 — Find Similar Events (Must, simplified)

| Acceptance criterion | Covered by |
|---|---|
| Shows dataset events similar in topic/audience/programming type, not by date alone | `findSimilarEvents` — "finds events with a concrete topic overlap"; "does not match on date alone" |
| Each result includes event name, host org (when available), and an explanation | `findSimilarEvents` — "includes the hosting organization and an explanation" |
| **Known, intentional gap:** academic-year prioritization of results by reference date (FR-14) | **Not implemented.** `timeframe` is free text in the PRD's own user flow; reliably parsing it into a real date wasn't attempted under CP-M4 time constraints. Documented in `recommendation-engine.ts`'s top comment. Results are ordered by match strength only. |
| No fabricated results when nothing matches | `findSimilarEvents` — "returns a clear no-match message instead of fabricating a result" |

## US-05 — Understand Recommendations (Must)

Covered incidentally by the US-02/US-03 explanation tests above — every
match in both suites asserts a non-empty `explanation` string citing a
concrete matched tag.

## US-06 — Handle No Good Matches (Must)

Covered by the "no-match" tests listed under US-02 and US-03 above, plus
`route.test.ts` — "returns explicit no-match messages instead of
fabricating results" (checks both sections together in one request).

## Explicitly not covered this milestone

- **US-04 (Programming Gaps):** not implemented. The UI shows an honest
  "Not implemented yet" message instead of a result, rather than faking an
  "insufficient data" conclusion for an analysis that never ran. The PRD
  itself (§13, item 3) leaves the comparison method and data-sufficiency
  threshold as an unresolved CP-M3 decision.
- **FR-4b (vague-input detection):** not implemented. The PRD marks the
  detection technique itself as an undecided CP-M3 decision (§13, item 4).
- **US-07 (org background info) / US-08 (filtering):** Should/Could Have
  per the PRD; not required for MVP launch (§7.7, FR-27). US-07 is
  substantially satisfied anyway since collaborator results already show
  name, mission, and category.
- **Dataset:** `web/lib/dataset/organizations.ts` and `events.ts` are a
  small, clearly-labeled **sample dataset**, not the real, validated
  Syracuse dataset the PRD describes as not yet sourced (§13, item 1).
  Matching logic is written against this sample data; it is not a claim
  that these are real, currently-operating organizations or real campus
  events.

## Unrelated test suites in this repo

`web/lib/__tests__/event-plan-store.test.ts` and the
`web/app/api/event-plans/**/__tests__` suites test the IST300 D08 CRUD
assignment feature (`/event-plans`), which is explicitly **not** part of
the CuseCollab MVP scope in `docs/backlog.md` or `docs/02-prd.md`. They're
listed here only so `npm test`'s full output is explained, not because
they map to any MVP acceptance criterion.
