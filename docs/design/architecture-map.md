# CuseCollab Architecture Map

> **Status note (added 2026-12-11, pre-submission):** The "Supabase
> Database" box below was the original CP-M3 plan. For CP-M4, the data
> actually ships as version-controlled TypeScript files instead — see
> `docs/decisions/002-no-external-database-before-demo.md`.

## Main flow

User
↓
Next.js Front End
↓
Next.js Server Logic
↓
Supabase Database
↓
Results shown back to the user

## Components

### Next.js Front End
Handles the planning form and displays results.

Serves:
- US-01: Start a Planning Session
- US-02: Find Potential Collaborators
- US-03: Find Similar Events
- US-04: Identify Programming Gaps
- US-05: Understand Recommendations
- US-06: Handle No Good Matches
- US-07: View Organization Information

↓

### Next.js Server Logic
Checks the user's input and decides what organizations and events are relevant.

Serves:
- FR-1–FR-5: Input and validation
- FR-6–FR-11: Collaborator matching
- FR-12–FR-15: Similar events
- FR-16–FR-21: Programming gaps
- FR-22–FR-24: No-match behavior

↓

### Supabase Database
Stores the organization and event information used by CuseCollab.

Main data:
- Organizations
- Events
- Audiences/categories

Serves:
- FR-6–FR-21
- Dataset-only requirements
- No fabricated organizations or events

↓

### Results
The user gets:
- possible collaborators
- similar events
- possible programming gaps
- an explanation for each result
- a clear message when there is not enough information