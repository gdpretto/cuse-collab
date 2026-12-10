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
| Select one or more planning organizations from the dataset (controlled, not free text) | `validatePlanningSession` — "accepts multiple planning organizations"; UI renders a fixed checkbox list for the primary selection. (A separate free-text field exists only for the FR-1b "not listed" exception below — it is not a substitute for this controlled list.) |
| Enter event description, goal, and intended audience | `validatePlanningSession` — "passes with all required fields present" |
| Optionally enter a preferred timeframe | Form field is optional; no validation requires it (not separately asserted — there's nothing to fail) |
| Submit without creating an account | `route.test.ts` — "submits without any credentials"; there is no login/account code anywhere in the app to bypass |
| If org/description/goal/audience missing, identify exactly which fields are missing, no recommendations generated | `validatePlanningSession` — blank-field cases (`it.each`); `route.test.ts` — "rejects a request missing required fields and names each one" |
| Whitespace-only required field treated as missing | `validatePlanningSession` — "treats a whitespace-only field as missing" |
| If the user's organization isn't in the dataset, state that clearly and don't substitute | Still true and unchanged — see FR-1b/FR-1c below for the new alternative path this leads to. The "My organization isn't listed" checkbox itself is client-side UI, manually verified in the browser. |
| **(Amendment 2026-11-29) FR-1b:** a session-only, unverified organization name is an alternative to a listed organization, not added to or verified against the dataset | `validatePlanningSession` — "accepts an unlisted organization name with no listed organizations at all"; "still requires something when neither a listed org nor an unlisted name is given" (confirms FR-1 is unchanged when no name is given); `route.test.ts` — "returns recommendations using only an unlisted organization name..." |
| **(Amendment 2026-11-29) FR-1c:** a typed name matching a dataset organization (case-insensitive) excludes that organization from the session's own collaborator results | `findCollaborators` — "excludes a dataset organization whose name matches a typed unlisted organization name, case-insensitively"; `route.test.ts` — same test as above, asserts the matching name is excluded |

## US-02 — Find Potential Collaborators (Must)

| Acceptance criterion | Covered by |
|---|---|
| Returns organizations from the dataset relevant to the event | `findCollaborators` — "an AI hackathon idea surfaces only United AI..."; "a psychology study-support idea surfaces only Psychology Club" |
| Planning organization(s) never appear in their own results | `findCollaborators` — "excludes the planning organization(s) from its own recommendations" |
| Each result includes name, available info, and an explanation citing a concrete characteristic | `findCollaborators` — "every match includes an explanation citing a concrete matched characteristic"; "grounds the explanation in the organization's actual mission, not just a tag list"; "does not cite generic audience overlap as the reason for a match" |
| Never claims an organization has agreed to collaborate | `findCollaborators` — "never implies a recommended organization has agreed to collaborate" |
| No fabricated results when nothing matches | `findCollaborators` — "returns a clear no-match message instead of fabricating a result"; `route.test.ts` — "returns explicit no-match messages" |
| A match's relevance is based on actual shared interests, not generic shared words/audience tags | `findCollaborators` — "a Greek life recruitment idea surfaces IFC and Panhellenic, and no longer the generic-word false positives"; "a community-service/cultural fundraiser idea no longer matches almost the entire dataset" |
| A Greek-letter organization and an RSO can be recommended to each other based on shared interests | `findCollaborators` — "a Greek-letter chapter planning an event is recommended a real RSO collaborator based on shared interests, not shared category" |
| Known abbreviations/synonyms are recognized without claiming general language understanding | `findCollaborators` — "recognizes a documented abbreviation/synonym pair (AI <-> artificial intelligence) without needing the exact dataset wording" |
| Tag weighting is a property of the dataset, not of who's excluded from a given request, and changes predictably as the dataset grows | `recommendation-engine.test.ts`, describe block "tag weighting is recomputed from the dataset, not hardcoded (dataset growth)" |

**(2026-12-10) Resolved: the two false-positive limitations previously documented here were fixed in Stage 2.** The original matcher counted raw tag-overlap with no weighting and no minimum relevance bar: a Greek-life recruitment query surfaced Psychology Club on the single generic word "social", and a community-service/cultural-fundraiser query matched 19 of the 20 organizations purely because nearly everyone shares the audience tag "all students". A third, more subtle bug was found while building the fix: the tag `"ai"` matched as a bare substring inside unrelated words like "raising" and "fundraiser" (`fundr-ai-ser`), which is how an unrelated AI club was appearing in fundraiser-related recommendations. All three are fixed by the weighted-relevance, whole-word matcher in `web/lib/recommendation-engine.ts` — see `docs/02-prd.md` §13 item 10 for the full writeup and before/after data.

## US-03 — Find Similar Events (Must, simplified)

| Acceptance criterion | Covered by |
|---|---|
| Shows dataset events similar in topic/audience/programming type, not by date alone | `findSimilarEvents` — "a psychology-focused idea surfaces the real Psychology Club events"; "does not match on date alone"; "the SGA Wellness Drop-In no longer matches purely on the single generic tag 'wellness'" (same weighted-relevance fix as US-02, applied to events) |
| Each result includes event name, host org (when available), and an explanation | `findSimilarEvents` — "includes the hosting organization and an explanation"; "grounds the explanation in the event's actual description, not just a tag list". The event date is also shown in the UI when present (`SampleEvent.date` is optional, matching FR-13's "when available"), though the date display itself is a UI concern not separately unit-tested. |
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

## UI polish (not separately acceptance-criteria-mapped)

A few results-page improvements aren't tied to a specific PRD acceptance
criterion but support US-05 (understanding recommendations) and the
overall product goal of feeling like a real tool, not a demo:
- An event-idea summary (planning org(s), description, goal, audience,
  timeframe) at the top of the results, so recommendations have context.
- A "Copy summary" button using the browser's built-in clipboard API — no
  new dependency, and copy failures (e.g. an insecure context) fail
  silently rather than erroring, since it's a convenience, not a core
  feature.
- The sample-data disclaimer badge now lives on the planning form itself
  (previously it only existed on the separate `/event-plans` CRUD page and
  in this repo's docs).
- The `/event-plans` D08 CRUD demo is no longer linked from the homepage
  (see README), so the main experience is just the planning flow.

These are UI-only changes with no new validation/matching logic, so they
aren't covered by new Jest tests — verified manually via the rendered
page and live `curl` requests instead.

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
- **Dataset (updated 2026-12-10):** `web/lib/dataset/organizations.ts` and
  `events.ts` now contain 20 real, named Syracuse organizations (including
  Greek life councils/chapters across IFC, Panhellenic, NPHC, NALFO, and
  MGC) and 4 real, dated
  events, each with a `sourceUrl`/`sourceName`/`verifiedDate` citation to
  a public SU News or events.syracuse.edu page. This is **not**
  comprehensive — 'Cuse Activities requires an SU NetID login and was not
  scraped (§13, item 1). Test fixtures were rewritten to use these real
  org/event names (e.g. "United AI," "Psychology Club," "Interfraternity
  Council (IFC)") in place of the earlier fictional ones; see
  `web/lib/__tests__/recommendation-engine.test.ts` for the three
  different example event ideas used to confirm the engine returns
  different, relevant results rather than the same organizations
  regardless of input.

## Unrelated test suites in this repo

`web/lib/__tests__/event-plan-store.test.ts` and the
`web/app/api/event-plans/**/__tests__` suites test the IST300 D08 CRUD
assignment feature (`/event-plans`), which is explicitly **not** part of
the CuseCollab MVP scope in `docs/backlog.md` or `docs/02-prd.md`. They're
listed here only so `npm test`'s full output is explained, not because
they map to any MVP acceptance criterion.
