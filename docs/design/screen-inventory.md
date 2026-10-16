# CuseCollab Prototype — Screen Inventory

Static HTML prototype location: `docs/design/prototype/`

Four screens, linked by a shared top navigation bar (`New event`, `Results`,
`Filtered example`, `No matches example`). No framework, backend, or data
layer — all content is static, labeled placeholder content, and
submit/filter controls are visually represented only.

## Screens

| Screen | File | Purpose |
|---|---|---|
| Describe Your Event | `index.html` | Event idea intake form, pre-filled with an example entry. |
| Recommendations Dashboard | `results.html` | Populated, unfiltered results for the example event: collaborators, similar events, and a found programming gap. |
| Filtered Example | `results-filtered.html` | Same event as `results.html`, shown with an example filter applied and a Remove Filter control, narrowed to fewer cards. |
| No Matches Example | `results-empty.html` | A different, niche example event showing "no good match" states for collaborators and similar events, plus an "insufficient information" gap state. |

## Screen → Story mapping

- **`index.html`** — US-01
- **`results.html`** — US-02, US-03, US-04, US-05, US-07
- **`results-filtered.html`** — US-02, US-03, US-05, US-07, US-08
- **`results-empty.html`** — US-02 (empty state), US-03 (empty state), US-04 (insufficient-data state), US-06

## Story → Screen mapping

| Story | Covered on | Notes |
|---|---|---|
| US-01 — Describe an Event Idea | `index.html` | Idea, goal, audience, timeframe fields; submit is a static button; no account fields present. |
| US-02 — Find Potential Collaborators | `results.html`, `results-filtered.html`, `results-empty.html` | Populated cards on the first two; "no close matches yet" state on the third. |
| US-03 — Find Similar Events | `results.html`, `results-filtered.html`, `results-empty.html` | Populated cards (with hosting org) on the first two; "no similar events found" state on the third. |
| US-04 — Identify Programming Gaps | `results.html` / `results-filtered.html`, `results-empty.html` | Two distinct states: a solid moss panel reporting evidence of underrepresented programming, vs. a dashed panel on `results-empty.html` explicitly stating there isn't enough data to compare — the copy calls out that this is a different situation from finding a gap. |
| US-05 — Understand Recommendations | `results.html`, `results-filtered.html` | Every collaborator and event card carries an inline "Why this match" / "Why this is similar" explanation. |
| US-06 — Handle No Good Matches | `results-empty.html` | Dedicated empty-state panels for both collaborators and similar events; copy states CuseCollab only shows data it already has and won't invent a match. |
| US-07 — View Relevant Organization Information | `results.html`, `results-filtered.html` | Organization cards show type, typical events, and typical size directly on the card (no expand/collapse interaction needed). |
| US-08 — Filter Results | `results-filtered.html` (primary), `results.html` (unfiltered baseline for contrast) | Filter chips and a Remove Filter control are present but non-functional; the two pages are static before/after snapshots. |
