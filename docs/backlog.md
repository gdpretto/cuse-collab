# CuseCollab Product Backlog

## MVP

The MVP allows a Syracuse University student organization leader to describe an event idea and receive information about possible collaborators, similar campus events, and possible programming gaps.

---

## US-01 — Describe an Event Idea

**As a** student organization e-board member,  
**I want to** describe the event I am planning,  
**so that** CuseCollab can give me relevant recommendations.

**Priority:** Must

### Acceptance Criteria
- The user can enter an event idea or description.
- The user can enter the goal of the event.
- The user can enter the intended audience.
- The user can enter a preferred timeframe.
- The user can submit the information without creating an account.

---

## US-02 — Find Potential Collaborators

**As a** student organization e-board member,  
**I want to** see organizations that may be good collaborators,  
**so that** I do not have to search for possible partners manually.

**Priority:** Must

### Acceptance Criteria
- The system returns organizations that are relevant to the proposed event.
- Each recommendation includes the organization name.
- Each recommendation includes a short explanation of why the organization may be relevant.
- The system does not claim that an organization has agreed to collaborate.

---

## US-03 — Find Similar Events

**As a** student organization e-board member,  
**I want to** see similar campus events,  
**so that** I can understand whether an event like mine is already being offered.

**Priority:** Must

### Acceptance Criteria
- The system shows events that are similar to the user's event idea.
- Each result includes the event name.
- Each result includes the organization hosting the event when that information is available.
- The results explain why the event was considered similar.

---

## US-04 — Identify Programming Gaps

**As a** student organization e-board member,  
**I want to** understand what kinds of programming appear less common,  
**so that** my organization can consider offering something different.

**Priority:** Must

### Acceptance Criteria
- The system uses the available event data to identify potentially underrepresented programming.
- The system does not claim that an event idea is completely unique.
- The system clearly states when there is not enough information to identify a programming gap.

---

## US-05 — Understand Recommendations

**As a** user,  
**I want to** know why something was recommended,  
**so that** I can decide whether the suggestion is useful.

**Priority:** Must

### Acceptance Criteria
- Collaborator recommendations include an explanation.
- Similar-event recommendations include an explanation.
- Explanations are based on information available to the system.

---

## US-06 — Handle No Good Matches

**As a** user,  
**I want to** know when the system cannot find a useful match,  
**so that** I am not given misleading recommendations.

**Priority:** Must

### Acceptance Criteria
- The system provides a clear message when no relevant collaborator is found.
- The system provides a clear message when no similar event is found.
- The system does not invent organizations or events.

---

## US-07 — View Relevant Organization Information

**As a** user,  
**I want to** see basic information about a recommended organization,  
**so that** I can decide whether I want to research them further.

**Priority:** Should

### Acceptance Criteria
- The result includes the organization name.
- The result includes available organization information used to make the recommendation.
- The user can distinguish between different recommended organizations.

---

## US-08 — Filter Results

**As a** user,  
**I want to** narrow the recommendations I receive,  
**so that** I can focus on the most relevant options.

**Priority:** Could

### Acceptance Criteria
- The user can filter or narrow results using at least one supported criterion.
- Applying a filter updates the displayed results.
- Removing a filter restores the broader results.

---

# MoSCoW Priorities

## Must Have
- Enter an event idea and planning information.
- Find potential collaborating organizations.
- Find similar campus events.
- Identify possible programming gaps.
- Explain why recommendations were made.
- Handle situations where there are no useful matches.

## Should Have
- Show useful background information about recommended organizations.

## Could Have
- Filtering or additional ways to narrow recommendations.

## Won't Have in the MVP
- User accounts or login.
- Direct messaging between organizations.
- Automatic emails to organizations.
- Room reservations.
- Event registration.
- Budget management.
- Attendance tracking.
- Flyer or social media creation.
- Replacing Cuse Activities.

---

## Implementation Status (added 2026-12-11, after CP-M4 Stage 4)

Everything above this line is the original backlog, unedited — the user
stories and acceptance criteria are exactly as first written, including
cases where the real implementation ended up more conservative or more
detailed than this backlog anticipated. This section is a status
annotation added afterward, not a rewrite of the plan; see
`docs/02-prd.md` for the amended requirements and the specific
implementation decisions behind each item below.

- **US-01 (Must):** Implemented, including a 2026-11-29 amendment letting
  a student type an unlisted organization's name for that session only
  (PRD §7.1, FR-1b/FR-1c).
- **US-02 (Must):** Implemented. Originally matched on raw tag-overlap
  counting; replaced 2026-12-10 with weighted relevance scoring after two
  real false-positive bugs were found against the live dataset (PRD §13
  item 10).
- **US-03 (Must):** Implemented, including academic-year-aware sorting
  that this backlog's acceptance criteria didn't originally specify (PRD
  §7.3 FR-14, §13 item 11).
- **US-04 (Must):** Implemented 2026-12-11 (PRD §7.4, FR-16/FR-20/FR-21,
  §13 item 3). This backlog's "clearly states when there is not enough
  information" criterion is satisfied by two deliberately distinct
  outcomes, "insufficient data" and "no clear difference found" — not
  collapsed into one message, since they're different claims about the
  same small, documented dataset.
- **US-05 (Must):** Implemented.
- **US-06 (Must):** Implemented.
- **US-07 (Should):** Implemented — organization results show name,
  mission, category, and a link to the organization's public source.
- **US-08 (Could):** Not implemented. Explicitly out of MVP scope per PRD
  FR-27; no Must-have story depends on it.
- A real, connected database (Supabase) was never part of any Must-have
  story above and remains intentionally disconnected before the demo —
  see `docs/decisions/002-no-external-database-before-demo.md`.