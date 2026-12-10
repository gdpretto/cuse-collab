# CuseCollab Product Requirements Document (PRD)

**Status:** Draft for CP-M2 (amended post-CP-M4 — see FR-1b/FR-1c, 2026-11-29)
**Author:** Gianmarco Pretto
**Last updated:** 2026-11-29

---

## 1. Problem Statement

Syracuse University student organization e-board members currently rely on manual, scattered research to plan events. To figure out whether a similar event has already happened, which organizations might be good collaboration partners, or whether a part of campus programming is underserved, leaders check Cuse Activities, Instagram pages, prior events, other organizations, and their own personal knowledge. This information exists, but pulling it together and interpreting it takes time and depends on what the individual leader happens to already know.

Informal conversations with e-board members from SHPE and Lambda Alpha Upsilon support this problem framing: participants described collaborator discovery as depending heavily on personal connections and existing knowledge of other organizations, and described awareness of similar events as depending on memory and word-of-mouth rather than any centralized source (see `docs/research/user-interviews.md`).

CuseCollab organizes this process. Given a description of an event a leader is planning, it surfaces potential collaborators, similar past/current events, and less-represented programming areas — all from a defined dataset, not from live web search or invented information.

CuseCollab does not replace Cuse Activities. It does not manage organizations, reserve rooms, manage budgets, or contact organizations on a user's behalf.

## 2. Target User

Syracuse University student organization e-board members who help plan events.

A single user may belong to more than one organization (e.g., a member of both SHPE and Lambda Alpha Upsilon). CuseCollab does not assume a user permanently belongs to one organization — instead, the user identifies which organization(s) are planning a given event at the start of each planning session.

Expected context of use: laptop, during an e-board meeting or independent event-planning work.

Research conversations with SHPE and Lambda Alpha Upsilon members suggested CuseCollab may be particularly valuable for newer e-board members, who have not yet built the personal connections or campus knowledge that experienced members currently rely on to identify collaborators (`docs/research/user-interviews.md`).

## 3. Job to Be Done

> "When my student organization is planning an event, I want to quickly see similar events and organizations that could be good collaborators, so I can plan something useful without repeating what is already happening on campus recently."

(Carried over from `docs/01-concept-brief.md`, §4.)

## 4. Product Goals

For the MVP, CuseCollab should let a user:
1. Describe an event idea along with who is planning it.
2. Receive potential collaborator organizations, drawn only from the available dataset, with an explanation for each.
3. Receive similar existing events, drawn only from the available dataset, with an explanation for each.
4. Receive an indication of programming areas that appear less represented in the available data.
5. Be told clearly, without fabricated results, when the data does not support a confident recommendation.

CuseCollab is explicitly **not** trying to guarantee that a suggested organization will collaborate, or that an event idea is unique. It is a research-organizing tool, not a matchmaking or scheduling guarantee.

## 5. MVP Scope

### Platform
- Laptop-first web application.
- No account or login required.
- No persistence of search/planning history between sessions.

### Data
- The MVP operates on a **defined, static dataset** of Syracuse University student organizations and campus events (not a live Cuse Activities integration or live scraping).
- The application may only present organizations and events that exist in this dataset.
- The application must never invent an organization, event, or prior collaboration.
- **Minimum product information needed, when available:**
  - Organization: name, description/mission.
  - Event: name, hosting organization, description/topic, date/timeframe, audience/category.
- The exact source schema, dataset size, format, and how the dataset is compiled/validated remain an **open implementation risk** (see Open Questions, §13) — the real dataset has not yet been validated against these minimum fields.
- *(Amendment, 2026-12-10)* The dataset now contains 20 real, named Syracuse organizations and 4 real, dated events, each with a `sourceUrl`/`sourceName`/`verifiedDate` citation to a public university source (news.syr.edu, experience.syracuse.edu, events.syracuse.edu). This is **not comprehensive** — 'Cuse Activities, Syracuse's authoritative RSO directory, requires an SU NetID login and is not public, so it is not scraped or used as a source (see §13, item 1 for the full finding). The current set was found via public SU News articles and public event-calendar pages only.

### Data — categories represented
Organizations currently span: Technology & Academic, Community Service, Community Service & Wellness, Recreation & Hobby/Engineering, Campus Spirit & Athletics, Professional Development & Sports, Leadership & Community Service, Academic & Social, Campus Governance, and Greek life. "Cultural interests" as a standalone RSO (e.g., an international/heritage-focused club) was not found from a legitimately public source in the time available and is an honest gap, not an oversight — though several Greek-letter chapters below do carry real cultural missions.

### Data — Greek life representation (2026-12-10)
Greek life at Syracuse is organized into distinct councils (IFC, Panhellenic, NPHC, NALFO, MGC, among others), each governing different chapters with their own, individually documented missions — not a single interchangeable "Greek life" category. The dataset represents this accurately:
- **IFC** and **Panhellenic**: council-level governance bodies (18 and 13 chapters respectively, per their official pages), not individual chapters.
- **NPHC**: Alpha Kappa Alpha Sorority, Inc. (sisterhood/scholarship/service) and Zeta Phi Beta Sorority, Inc. (civic/cultural/professional development) — two of Syracuse's 7 real NPHC chapters.
- **NALFO**: Lambda Theta Alpha Sorority (activism/fundraising/volunteering for marginalized communities) — one of Syracuse's 9 real NALFO chapters.
- **MGC**: alpha Kappa Delta Phi Sorority (service/scholarship/Asian-Awareness) — one of Syracuse's 6 real MGC chapters.

These are a representative sample, not the full roster of any council — chosen specifically because each has a distinct, well-documented real mission (service, cultural, professional, academic) rather than just a recruitment/social framing. Matching is driven by each chapter's actual topic tags, not by its council category, so a Greek-letter chapter and an RSO can both be recommended for the same event when their real, documented interests genuinely overlap.

*(Amendment, 2026-12-10)* `SampleOrganization` now carries a structured `organizationType` field (`"RSO"` / `"Greek Governing Council"` / `"Greek Chapter"`) plus `affiliatedCouncil` for chapters, in addition to the free-text `category` label — so the council-vs-chapter distinction is explicit in the data model, not just human-readable text. It is not used for matching/filtering, only for accurate display and documentation.

*(Amendment, 2026-12-10)* Two records were narrowed after review to avoid presenting an inference as a confirmed fact: SGA's mission text now states only what its cited source (an event listing) actually supports, rather than a general "student government" mandate that source doesn't describe; and the Psychology Club Study Session event's `hostOrganizationId` is flagged in code as inferred from the event's own title, not an explicitly labeled "organizer" field on the source page (the other three events' organizers are explicitly confirmed by their sources).

### In scope (Must Have, reconciled with `docs/backlog.md`)
- Enter a planning session: planning organization(s), event idea, goal, audience, and (optional) timeframe.
- Identify missing required information before generating recommendations.
- Find potential collaborating organizations, excluding the planning organization(s) themselves.
- Find similar campus events.
- Identify possible less-represented programming areas.
- Explain why each recommendation was made.
- Clearly handle the case where there are no useful matches, without inventing filler results.

### In scope (Should Have)
- Show available background information about recommended organizations (name, short mission/description, relevant audience/category, reason for recommendation). Full organization profiles are not required.

### In scope (Could Have — not required for MVP)
- Filtering/narrowing of results. The MVP should not be architected around filtering; it may be added later without being a launch requirement.

### Out of scope (Won't Have) — see §11.

## 6. User Flow

1. User opens CuseCollab (laptop web browser, no login).
2. User starts a new planning session.
3. User enters:
   - Planning organization(s) — required; selected from CuseCollab's dataset of Syracuse University organization records (controlled selection, not free text), **or** (amendment, 2026-11-29) a session-only, unverified organization name typed after indicating the organization isn't listed — see FR-1b
   - Event idea/description — required
   - Goal of the event — required
   - Intended/target audience — required
   - Preferred timeframe — optional
4. User submits the session.
   - If any required field is missing, the app tells the user what is missing and does not generate recommendations.
   - If the user's organization is not available in the dataset, the app clearly states that the organization is not currently available, does not substitute or guess another organization, and offers the unverified-name path in FR-1b as the alternative.
5. If all required fields are present, CuseCollab returns three result sections:
   - Potential collaborators
   - Similar events
   - Less-represented programming observations
6. Each result includes a plain-language explanation of why it was surfaced.
7. If a section has no sufficiently relevant result, that section clearly states so instead of showing a weak or unrelated result.
8. The session ends without saving anything; a new session starts from a blank state.

## 7. Functional Requirements

### 7.1 Session Input
- FR-1: The system shall require the user to select one or more planning organizations from CuseCollab's dataset of Syracuse University organization records before recommendations are generated. Free-text entry is not permitted as a substitute for this controlled selection; the only free-text organization path is the narrow exception defined in FR-1b.
- FR-1a: If the organization the user represents is not available in CuseCollab's dataset, the system shall clearly state that the organization is not currently available and shall not substitute or guess another organization on the user's behalf. Creating or editing organization records in the dataset is not part of the MVP (see §11) — FR-1b does not add, verify, or persist an organization record; it only accepts a name for the current session.
- FR-1b *(amendment, 2026-11-29 — adds this requirement; does not relax FR-1 or FR-1a)*: When the user indicates their organization is not available in the dataset (FR-1a), the system shall let them type an organization name for that planning session only. This name is **not** added to, or verified against, CuseCollab's organization dataset, is not persisted beyond the session (consistent with §5's no-persistence rule), and the UI shall clearly state that typing a name does not create an account or register an organization. A typed name does not satisfy FR-1 on its own merits — it is a distinct, explicitly unverified path, and the system must not present it as equivalent to a dataset-verified planning organization anywhere in the result explanations.
- FR-1c *(amendment, 2026-11-29)*: If a typed, unverified organization name (FR-1b) matches the name of an organization in the dataset (case-insensitive, trimmed), the system shall exclude that dataset organization from the collaborator recommendations for that session, the same as if it had been selected from the controlled list (see FR-7). This is a best-effort name match, not a verification that the user is actually affiliated with that organization.
- FR-2: The system shall require an event description, event goal, and intended audience before recommendations are generated.
- FR-3: The system shall accept an optional preferred timeframe.
- FR-4: If any required field (planning organization(s), event description, goal, or audience) is missing at submission, the system shall identify which specific field(s) are missing and shall not generate recommendations until they are provided.
- FR-4a: A required field containing only whitespace shall be treated as missing for the purposes of FR-4.
- FR-4b: If the event description, goal, or target audience is present but too vague to support meaningful matching, the system shall not fabricate results. It shall instead tell the user that more detail is needed and identify which field(s) should be clarified.
- FR-5: The system shall not require account creation or login at any point.

### 7.2 Potential Collaborators
- FR-6: A potential collaborator is defined as an organization in the dataset whose mission, audience, interests, or previous programming meaningfully overlaps with the proposed event. A collaborator result shall only be presented when the available data shows at least one concrete, relevant overlap in purpose/topic, audience, mission/interests, or prior programming. A shared date, or a generic fact such as both being student organizations, is not sufficient on its own.
- FR-7: The system shall exclude the planning organization(s) selected in FR-1 from the list of recommended collaborators for that session.
- FR-8: Each collaborator recommendation shall include: organization name, available relevant organization information, and a short explanation of the recommendation.
- FR-9: Each explanation shall cite at least one concrete matching characteristic: shared audience, shared topic, similar mission, related interests, or relevant previous programming.
- FR-10: The system shall not state or imply that a recommended organization has agreed to collaborate.
- FR-11: The system shall only recommend organizations that exist in its dataset.

### 7.3 Similar Events
- FR-12: Similarity between the proposed event and a dataset event shall be evaluated primarily on: purpose/topic overlap, intended audience overlap, and type of programming. A similar-event result shall only be presented when the available data shows at least one concrete, relevant overlap in one of those dimensions. Date proximity alone shall not be sufficient to classify two events as similar, and a generic fact such as both being student-run events is not sufficient on its own.
- FR-13: Each similar-event result shall include, when available in the dataset: event name, hosting organization, date/timeframe, and a short explanation of why it was considered similar.
  - *(Amendment, 2026-12-11, Stage 3)* The display additionally includes: a dynamically computed past/upcoming status (never stored or hardcoded — computed fresh against the current date each time), a source link to the event's cited public Syracuse source, and, for the one event whose organizer isn't explicitly labeled by its source (see `web/lib/dataset/events.ts`), an explicit note that the organizer is inferred rather than confirmed.
- FR-14: For the MVP, an academic year runs from August 1 through July 31. When multiple similar events are available, the system shall prioritize records from the academic year containing the reference date over records from other academic years. The reference date is the user-provided preferred timeframe (FR-3) when one is entered; if no preferred timeframe is provided, the reference date is the date of the current planning session. This prioritization affects ordering/emphasis only — it is not an instruction to exclude relevant events from other academic years. This prioritization is supported by research feedback that a similar event happening around the same time is more relevant to flag than one from an earlier academic year (`docs/research/user-interviews.md`).
  - *(Amendment, 2026-12-11, Stage 3 implementation)* **Resolved — exact sort behavior.** Topic/audience relevance (FR-6/FR-12's weighted scoring) is always the primary sort key; academic-year membership is used only as a tiebreaker between events that are *already* equally relevant. An event must first clear the minimum relevance score to appear at all — academic-year membership never promotes an event that didn't qualify, and never outranks a more topically relevant one. This was an explicit product decision (not implied by the literal "prioritize... over" wording above) made because a timing coincidence alone is weak evidence of similarity; see `web/lib/recommendation-engine.ts`'s `findSimilarEvents` and the "academic-year prioritization never outranks topic relevance" test suite in `web/lib/__tests__/recommendation-engine.timeframe.test.ts` for the precise, tested behavior. If the preferred timeframe doesn't parse to an exact date (vague text, or a recognizable-but-invalid date), the reference date falls back to the current session date exactly as specified above, and the student is told plainly that their timeframe wasn't used as an exact date — never silently reinterpreted as one.
- FR-15: The system shall only surface events that exist in its dataset.

### 7.4 Programming Gaps
- FR-16: A programming-gap observation is a **descriptive comparison** across the categories/themes present in the available event dataset (e.g., noting that a topic or audience type appears less often than others), not a statistical guarantee or an algorithmic ranking. The exact comparison method is a CP-M3 implementation decision (see Open Questions, §13).
  - *(Amendment, 2026-12-11, Stage 4)* **Resolved — comparison method, eligible themes, and scope.** Implemented in `findProgrammingGaps` (`web/lib/recommendation-engine.ts`) as a **dataset-wide** snapshot — comparing themes across all documented events, not scoped to the student's own submitted event idea. This is a deliberate distinction from the collaborator/similar-event sections (FR-6/FR-12), which *are* scoped to the submission: this section instead answers "what does CuseCollab's own data show overall", independent of what any one student typed. The comparison counts how many documented events carry each topic tag that's on an explicit, manually curated eligible-themes allowlist (`GAP_ANALYSIS_ELIGIBLE_THEMES`) — tags describing a generic event format/tone/audience rather than a specific subject-matter theme (e.g. "social", "community") are deliberately excluded by default, so a tag doesn't count as a "programming theme" just because it's common. See that constant's doc comment for the exact maintenance rule.
- FR-17: The system shall not state or imply that an event idea is completely unique.
- FR-18: The system shall not state or imply that no one at Syracuse has done something before.
- FR-19: The system shall not state or imply that the dataset represents every event occurring on campus.
- FR-20: Programming-gap observations shall be phrased as data-scoped observations (e.g., "This type of programming appears less represented in the available event data"), not as absolute claims.
  - *(Amendment, 2026-12-11, Stage 4)* Implemented wording follows this pattern exactly (e.g. "X appears less frequently in CuseCollab's documented events... than Y"), always paired with an explicit "not a complete record of Syracuse programming" caveat (FR-19) and a note that events can carry more than one theme, so theme counts aren't mutually exclusive.
- FR-21: The system shall only make a programming-gap observation when there are enough relevant records in the dataset to meaningfully compare categories or themes. If the data is too sparse to support that comparison, the system shall display an insufficient-data message instead of guessing.
  - *(Amendment, 2026-12-11, Stage 4)* **Resolved — threshold and the insufficient-data/no-clear-difference distinction.** Two named, documented constants gate the comparison: `MIN_EVENTS_PER_GAP_THEME = 2` (a theme needs at least this many documented events to count as a real category, not a single data point) and `MIN_QUALIFYING_GAP_THEMES = 2` (need at least this many qualifying themes to compare at all). These are explicitly conservative, documented choices suited to a small, exploratory dataset — not a statistically validated measure of real Syracuse-wide programming, and not tuned to produce a dramatic result from today's tiny dataset. Two distinct outcomes are deliberately *not* collapsed into one: **insufficient-data** (fewer than `MIN_QUALIFYING_GAP_THEMES` themes clear the per-theme minimum — there isn't enough data to compare at all) is a different, more conservative claim than **no-clear-difference** (enough themes qualify, but their counts are tied — there *is* enough data to compare, and the honest answer is "no gap found yet"). Ties among the least-frequent qualifying themes are broken deterministically by reporting *every* tied theme (never an arbitrary single pick), in alphabetical order. As of 2026-12-11, the real 4-event dataset produces `no-clear-difference` (psychology and wellness are tied at 2 events each) — an honest reflection of a tiny dataset, not a bug. See `web/lib/__tests__/recommendation-engine.gap.test.ts` for the full test coverage (insufficient-data, no-clear-difference, a genuine observation, deterministic tie-breaking, overlapping-tag counting, boundary conditions, and dataset-growth behavior) and FR-25's sibling amendment for the UI section name ("Programming coverage").

### 7.5 No-Match Behavior
- FR-22: If no collaborator in the dataset meets the relevance bar in FR-6, the system shall clearly state that no strong collaborator match was found in the available data, rather than returning a weak or unrelated result.
- FR-23: If no event in the dataset meets the relevance bar in FR-12, the system shall clearly state that no sufficiently similar events were found in the available data.
- FR-24: The system shall never fabricate a result to avoid returning an empty section.
- The bar for "sufficiently similar" / "meaningfully overlapping" vs. "not a match" is defined behaviorally in FR-6 and FR-12: at least one concrete, relevant overlap in purpose/topic, audience, mission/interests, or prior programming; a shared date or a generic fact such as both being student organizations does not qualify on its own. The exact technical/algorithmic method for detecting that overlap is a CP-M3 implementation decision (see Open Questions, §13).

### 7.6 Organization Information Display
- FR-25: When available, a recommended organization's display may include: name, short mission/description, relevant audience/category, and the reason for recommendation.
  - *(Amendment, 2026-12-11, Stage 3)* The display additionally includes a source link to the organization's cited public Syracuse source. When a source is thin, nothing beyond what it actually states is shown — no contact details, mission, or membership information is invented to fill the display.
- FR-26: Full organization profiles (e.g., complete history, membership, contact details) are not required for the MVP.

### 7.7 Filtering
- FR-27: Filtering of results is a Could Have feature and is not required for MVP launch. The MVP's core flow (§6) must function completely without it.

## 8. User Stories and Acceptance Criteria

This section carries forward and amends the user stories in `docs/backlog.md`. Amendments reflect decisions made in this PRD that the backlog left unspecified; none contradict the backlog's original Must-have priorities.

### US-01 — Start a Planning Session (amends backlog US-01)
**As a** student organization e-board member, **I want to** identify who is planning the event and describe the event, **so that** CuseCollab can give me relevant, non-self-referential recommendations.

**Priority:** Must

**Acceptance Criteria:**
- The user can select one or more planning organizations from CuseCollab's dataset of organization records (controlled selection, not free text).
- The user can enter an event idea/description, the event's goal, and the intended audience.
- The user can optionally enter a preferred timeframe.
- The user can submit without creating an account.
- If planning organization(s), description, goal, or audience are missing, the system identifies exactly which fields are missing and does not generate recommendations.
- If the user's organization is not available in the dataset, the system clearly states that the organization is not currently available and does not substitute or guess another organization.
- *(Amendment, 2026-11-29, FR-1b/FR-1c)* If the user's organization is not available in the dataset, the user can instead type their organization's name for that session only. This does not create an account, does not register or verify the organization, and is not saved after the session. If the typed name matches an existing dataset organization, that organization is excluded from the session's own collaborator results.

*(Amendment vs. backlog: adds the planning-organization field, the missing-field behavior, controlled (dataset-only) organization selection, and the unavailable-organization message — none of which the original backlog specified. Further amended 2026-11-29 to add the session-only unverified-name path above, in response to real usability feedback that requiring a dataset match blocked anyone whose organization isn't in the sample dataset from using the planning feature at all.)*

### US-02 — Find Potential Collaborators (amends backlog US-02)
**As a** student organization e-board member, **I want to** see organizations that may be good collaborators, **so that** I do not have to search for possible partners manually.

**Priority:** Must

**Acceptance Criteria:**
- The system returns organizations from the dataset that are relevant to the proposed event.
- The planning organization(s) identified in US-01 are never included in this organization's own recommendation results.
- Each recommendation includes the organization name, available relevant information, and a short explanation citing a concrete matching characteristic.
- The system does not claim that an organization has agreed to collaborate.

*(Amendment vs. backlog: adds explicit self-exclusion of the planning organization(s), which the original backlog did not address.)*

### US-03 — Find Similar Events (unchanged from backlog US-03, clarified)
**As a** student organization e-board member, **I want to** see similar campus events, **so that** I can understand whether an event like mine is already being offered.

**Priority:** Must

**Acceptance Criteria:**
- The system shows dataset events similar in purpose/topic, audience, and programming type — not similar merely by date.
- Each result includes the event name, hosting organization (when available), date/timeframe (when available), and an explanation of the similarity.
- Events from the academic year containing the reference date (defined as August 1–July 31) are prioritized over events from other academic years, when available. The reference date is the preferred timeframe if the user provided one, otherwise the date of the current planning session.
- Prioritization affects ordering/emphasis only; relevant events from other academic years are not excluded.

### US-04 — Identify Programming Gaps (unchanged from backlog US-04, clarified)
**As a** student organization e-board member, **I want to** understand what kinds of programming appear less common, **so that** my organization can consider offering something different.

**Priority:** Must

**Acceptance Criteria:**
- The system uses available event data to identify potentially underrepresented programming, phrased as a data-scoped observation.
- The system does not claim an event idea is completely unique or that the dataset is exhaustive.
- The system clearly states when there is not enough information to identify a programming gap.

*(Amendment, 2026-12-11, Stage 4)* Displayed in the UI as "Programming coverage" rather than "Programming gap" — the section is a dataset-wide snapshot (see FR-16 amendment), and "coverage" avoids implying a confirmed gap exists before the data actually supports that conclusion. The section always shows the total number of documented events analyzed and the per-theme counts behind its conclusion (themes below the comparison threshold are shown too, labeled as not having enough data), so the observation is checkable rather than a black box, even in the insufficient-data/no-clear-difference cases where no "gap" is identified.

### US-05 — Understand Recommendations (unchanged from backlog US-05)
**As a** user, **I want to** know why something was recommended, **so that** I can decide whether the suggestion is useful.

**Priority:** Must

**Acceptance Criteria:**
- Collaborator recommendations include an explanation citing a concrete matching characteristic.
- Similar-event recommendations include an explanation of the similarity basis.
- Explanations are based only on information available in the dataset.

### US-06 — Handle No Good Matches (unchanged from backlog US-06)
**As a** user, **I want to** know when the system cannot find a useful match, **so that** I am not given misleading recommendations.

**Priority:** Must

**Acceptance Criteria:**
- The system provides a clear message when no relevant collaborator is found.
- The system provides a clear message when no similar event is found.
- The system does not invent organizations or events to fill empty result slots.

### US-07 — View Relevant Organization Information (unchanged from backlog US-07)
**As a** user, **I want to** see basic information about a recommended organization, **so that** I can decide whether I want to research them further.

**Priority:** Should

**Acceptance Criteria:**
- The result includes the organization name.
- The result includes available organization information used to make the recommendation.
- The user can distinguish between different recommended organizations.

### US-08 — Filter Results (unchanged from backlog US-08)
**As a** user, **I want to** narrow the recommendations I receive, **so that** I can focus on the most relevant options.

**Priority:** Could

**Acceptance Criteria:**
- The user can filter or narrow results using at least one supported criterion.
- Applying a filter updates the displayed results.
- Removing a filter restores the broader results.

*(Not required for MVP launch; core flow must work without it.)*

## 9. System Behavior Rules

These are cross-cutting rules that apply across all features:
- The system operates only on its defined dataset; it does not perform live lookups against Cuse Activities or any external source for the MVP.
- The system never presents an organization, event, or collaboration that does not exist in its dataset.
- The system never states or implies that a recommended organization has agreed to collaborate.
- The system never states or implies an event idea is unique, or that its dataset is a complete record of campus programming.
- The organization(s) identified as planning the current event are excluded from that session's collaborator recommendations.
- When a result category has no sufficiently relevant match, the system states that clearly instead of lowering its relevance bar to fill the section.

## 10. Empty / Error / No-Match States

| Situation | Required behavior |
|---|---|
| Required field(s) missing at submission | Identify the specific missing field(s); do not generate recommendations |
| Required field contains only whitespace | Treated as missing; same behavior as an empty field |
| The user's organization is not available in the dataset | State clearly that the organization is not currently available; do not substitute or guess another organization; offer the session-only unverified-name path (FR-1b) as the alternative, clearly labeled as not an account or registration |
| Event description, goal, or audience present but too vague to support meaningful matching | Do not fabricate results; tell the user more detail is needed and identify which field(s) should be clarified |
| No sufficiently relevant collaborator in dataset | State clearly that no strong collaborator match was found in the available data |
| No sufficiently similar event in dataset | State clearly that no sufficiently similar events were found in the available data |
| Not enough relevant records to compare categories/themes for a programming-gap observation | Display an insufficient-data message instead of guessing |
| Planning organization would otherwise appear as its own collaborator | Exclude it silently (not an error state — expected filtering behavior) |

Whitespace-only and vague-content handling are defined at the product level above (FR-4a, FR-4b). The specific technical method for detecting "too vague" (e.g., minimum length, keyword presence, language detection) is a CP-M3 implementation decision (see Open Questions, §13).

## 11. Out of Scope / Non-Goals (MVP)

The following are explicitly not part of the MVP:
- User accounts and login
- Saved search/planning history between sessions
- Direct messaging between organizations
- Automatic emails to organizations
- Automatically contacting potential collaborators
- Room reservations
- Event registration
- Budget management
- Attendance tracking
- Flyer generation
- Social media posting
- Full student organization management
- Creating or editing organization records in the dataset
- Replacing Cuse Activities
- Guaranteeing that another organization will collaborate
- Guaranteeing that an event idea is unique
- Filtering (deferred; Could Have only)
- Live Cuse Activities API integration or live web scraping

## 12. Assumptions

- A defined dataset of Syracuse student organizations and campus events will be available to build against; this PRD does not specify how that dataset is created, sourced, or maintained.
- Users access CuseCollab on a laptop web browser; no mobile-specific experience is assumed.
- A single planning session is self-contained and does not need to reference any other session.
- A user planning an event on behalf of multiple organizations selects all relevant planning organizations in that one session (per the SHPE / Lambda Alpha Upsilon example in the product context).

## 13. Open Questions and Risks

The following are genuinely unresolved at the product-decision level (CP-M2) because they depend on either the real dataset (not yet validated) or on implementation choices that belong to CP-M3. Each item below states why it cannot be resolved now.

1. **Dataset schema and validation** — §5 defines the minimum fields CuseCollab needs (organization name/description; event name, hosting organization, description/topic, date/timeframe, audience/category). **Partially resolved (2026-12-10):** the schema now includes `sourceUrl`/`sourceName`/`verifiedDate` on every record (§5), and 20 real organizations + 4 real events have been sourced this way. **Still open:** 'Cuse Activities (syracuse.campuslabs.com/engage) is Syracuse's authoritative, comprehensive RSO directory, but it requires an SU NetID login to browse at all — confirmed by direct attempts to access it, which returned no content without authentication. It is not a public source, so it cannot be used without either a logged-in student manually compiling data from it (a real option for a future iteration, subject to its terms) or accepting the much smaller set of RSOs/events that happen to be named in public SU News articles and public event-calendar pages. **[TODO: data discovery needed]** for going beyond that smaller public set.
2. **Technical matching implementation** — FR-6 and FR-12 define what counts as a meaningful match at the product level (at least one concrete, relevant overlap in topic/audience/mission/programming; a shared date or "both are student orgs" does not qualify). **Resolved (2026-12-10, Stage 2):** see §13 item 10 for the chosen algorithm (weighted tag relevance with a minimum score).
3. **Programming-gap comparison method** — **Resolved (2026-12-11, Stage 4)**, see FR-16/FR-21 amendments. Method: relative frequency by eligible topic tag (an explicit, curated allowlist excludes generic format/audience tags), computed across the full event dataset. Threshold: `MIN_EVENTS_PER_GAP_THEME = 2` and `MIN_QUALIFYING_GAP_THEMES = 2`, documented as conservative choices for this small, exploratory dataset — not a statistically validated measure of campus-wide programming, and expected to be revisited as the real dataset grows.
4. **Detecting "too vague" input** — FR-4b requires the system to ask for clarification when a required field is present but too vague to support matching. The specific technical signal used to detect vagueness (e.g., minimum length, absence of concrete nouns, language detection) is left to CP-M3. **[TODO: CP-M3 decision]** — a product-level rule (vague input must not produce fabricated results) is set now; the detection mechanism is an implementation choice.
5. **Research gap (partially addressed)** — Informal conversations with e-board members from SHPE and Lambda Alpha Upsilon (`docs/research/user-interviews.md`) support the concept brief's claim that manual search is time-consuming (docs/01-concept-brief.md, §5) and support the value of collaborator discovery and similar-event detection as described in this PRD. This research is informal and limited to two organizations; it does not validate the concept brief's stated "biggest unknown" — whether the available event data has enough detail to support useful recommendations (§6) — since that question depends on the real dataset (item 1), not on user attitudes. **[TODO: research needed]** — broader research (more organizations) and a data audit are still needed.
6. **Success criteria measurement** — §14 defines success as observable system behavior (e.g., zero fabricated results). Any success criteria involving real users (e.g., "e-board members find recommendations useful") would require user testing not yet conducted; the informal research in item 5 supports the problem being real but was not a usability or satisfaction test of CuseCollab itself. **[TODO: research needed]** — depends on the same research gap as item 5.
7. **Future opportunity: easier organization contact** — Participants in the informal research expressed interest in an easier way to contact or indicate interest in collaborating with another organization (`docs/research/user-interviews.md`). Direct messaging and automatic contact remain out of scope for the MVP (§11). This is noted here as a candidate for future scope discussion, not as an MVP requirement, and should not be added to the MVP without a separate scope review.

Resolved since the previous draft (no longer open): the academic-year definition (§7.3, FR-14), whitespace/vague-input handling at the product level (§7.1, FR-4a/FR-4b), the minimum dataset fields (§5), and filter criteria — filtering remains a Could Have outside MVP scope and is not a blocker for launch. Informal user research has also been conducted (§13, item 5) and supports the core problem framing in §1; broader research and the dataset audit remain open. Also resolved: planning organizations must be selected from the dataset rather than entered as free text, with a defined message when the user's organization is not in the dataset (§6, §7.1, FR-1/FR-1a, US-01); and the reference date used to prioritize similar events by academic year is the preferred timeframe when provided, otherwise the current session date (§7.3, FR-14, US-03).

8. **(2026-11-29) Resolved: unverified organizations.** Hands-on use of the CP-M4 build surfaced that requiring a dataset match for every planning organization blocks anyone whose organization isn't in the (currently small, sample) dataset from using the planning feature at all. Resolved by FR-1b/FR-1c (§7.1) and the US-01 amendment (§8): a session-only, unverified organization name is now an explicit alternative to FR-1a's "not available" message, never added to or verified against the dataset, excluded from its own collaborator results on a best-effort name match. This does not relax FR-1's controlled-selection rule for the primary organization picker, and does not reopen §11's "creating or editing organization records" as in scope.
9. **(2026-12-10) Resolved: fictional dataset replaced with real, sourced data.** The 8 fictional sample organizations and events were replaced with 20 real, named Syracuse organizations (including Greek life councils and chapters across IFC, Panhellenic, NPHC, NALFO, and MGC — see §5) and 4 real, dated events, each carrying a public-source citation (§5). 'Cuse Activities was confirmed to require an SU NetID login and is therefore not used as a source — see item 1 above for the full finding. A real external database was deliberately **not** added as part of this work; see `docs/decisions/002-no-external-database-before-demo.md` for that decision and its reasoning.
10. **(2026-12-10) Resolved: matching algorithm redesigned (Stage 2) after a real false-positive was found against the real dataset (item 9).** The original matcher counted how many of an organization's/event's tags appeared as a plain substring in the query text, with no weighting and no minimum score. Live testing against the real dataset surfaced two concrete problems: (a) a generic, widely-shared tag (e.g. the audience tag "all students", present on 19 of 20 organizations, or the topic tag "social") counted exactly as much as a tag only one organization has, so a single community-service/cultural-fundraiser query matched 19 of 20 organizations; (b) plain substring matching, not whole-word matching, let short tags match inside unrelated words — the tag "ai" matched inside "raising" and "fundraiser" (`fundr-ai-ser`), surfacing an unrelated AI club in a fundraiser recommendation. The replacement (`web/lib/recommendation-engine.ts`): every topic/audience tag is weighted by `1 / (number of organizations or events sharing it)`, recomputed from the live dataset on every call (not a hardcoded or cached table); matching requires a whole word/phrase boundary; audience-tag evidence only re-ranks organizations that already clear a minimum topic-tag relevance score (`MIN_RELEVANCE_SCORE`, a single named, documented constant), never qualifies one by itself; and a small, explicit, manually-curated list of known-equivalent phrasings (currently just `"ai"` / `"artificial intelligence"`) is recognized without claiming general semantic understanding. This remains fully deterministic, explainable, and dataset-grounded — no ML/embeddings were introduced, consistent with CLAUDE.md's "Recommendation System" constraint. `web/lib/__tests__/recommendation-engine.test.ts` includes a dedicated "dataset growth" suite proving that adding organizations shifts individual tag weights predictably rather than making results unpredictable.

11. **(2026-12-11) Resolved: FR-14 implemented (Stage 3) — real event dates now drive status and prioritization.** Each event's past/"today"/upcoming status is computed fresh against the current date (in America/New_York) on every request — never stored, cached, or hardcoded. The user's preferred timeframe (FR-3) is parsed by a small, deterministic parser (`web/lib/date-utils.ts`) that recognizes only unambiguous, explicit-year formats (e.g. "2026-12-11", "12/11/2026", "December 11, 2026") and validates real calendar dates (leap years, days-per-month); a vague or invalid timeframe is never silently guessed — it falls back to the current session date as FR-14 specifies, and the student is told plainly which happened. All date comparisons are plain string/integer arithmetic, never a constructed `Date` object, so the result can't be shifted by a server or browser timezone. See §7.3 FR-14's amendment above for the exact sort behavior (relevance first, academic year as a tiebreaker only) and FR-13's amendment for what the event display now shows.

## 14. Success Criteria

Reconciled with the product's actual constraints (no accounts, no persisted data, no live testing described in this repository), success for the MVP should be defined as **observable, testable system behavior**, not user-satisfaction metrics that would require research not yet conducted:

- Every completed planning session (all required fields present) returns a result for all three categories (collaborators, similar events, programming gaps) — either a recommendation or an explicit no-match/insufficient-data message. No session silently fails or returns nothing.
- Zero instances of the system recommending an organization or event not present in the dataset.
- Zero instances of the system recommending a planning organization as its own collaborator.
- Zero instances of the system claiming an organization has agreed to collaborate, or that an event/programming gap is guaranteed unique.
- Every recommendation returned includes a non-empty, characteristic-based explanation (FR-9).

[TODO: research needed] — any success criteria involving real users (e.g., "e-board members find recommendations useful") would require user testing that is out of scope for this document and not present in `docs/research/`. Do not treat this PRD as validating product-market fit; it defines what the system must do, not whether people will find it valuable.

---

*This PRD reflects decisions approved for CP-M2. Items marked [TODO: data discovery needed], [TODO: CP-M3 decision], or [TODO: research needed] are unresolved and should not be treated as implemented behavior by any agent building from this document.*
