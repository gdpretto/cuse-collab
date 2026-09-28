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