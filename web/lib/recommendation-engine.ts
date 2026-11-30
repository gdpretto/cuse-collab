// Deterministic, rule-based matching only — no ML/embeddings, per
// CLAUDE.md ("Recommendation System") and docs/02-prd.md §13 item 2, which
// leaves the exact technique open but requires it to be explainable and
// testable. The rule: an organization or event is a candidate match when at
// least one of its topic/audience tags appears as text in the planning
// session's combined description + goal + audience. This satisfies
// FR-6/FR-9/FR-12 (match requires a concrete overlap; a shared date alone
// never counts, because dates play no part in this check at all).
//
// Known, documented simplification for CP-M4: FR-14's academic-year
// prioritization of similar events by the reference date (preferred
// timeframe, or the session date) is NOT implemented. The `timeframe`
// field is free text in the PRD's own user flow (§6), and reliably parsing
// arbitrary free text into a date here risked introducing bugs under time
// pressure. Similar events are ordered by match strength only. See
// docs/test-plan.md for the explicit list of what this does and doesn't
// cover.

import { ORGANIZATIONS, SampleOrganization } from "./dataset/organizations";
import { EVENTS, SampleEvent } from "./dataset/events";

export interface PlanningSessionInput {
  planningOrganizationIds: string[];
  // PRD amendment 2026-11-29 (FR-1b/FR-1c): a session-only, unverified
  // organization name, used only when the user's real organization isn't
  // in the dataset. Never added to or checked against ORGANIZATIONS, never
  // persisted — see the PRD amendment for the full rationale.
  unlistedOrganizationName?: string;
  eventDescription: string;
  goal: string;
  audience: string;
  timeframe?: string;
}

export type PlanningSessionValidationErrors = Partial<
  Record<"planningOrganizationIds" | "eventDescription" | "goal" | "audience", string>
>;

export function validatePlanningSession(
  input: Partial<PlanningSessionInput>
): PlanningSessionValidationErrors {
  const errors: PlanningSessionValidationErrors = {};

  const orgIds = (input.planningOrganizationIds ?? []).filter(
    (id) => typeof id === "string" && id.trim().length > 0
  );
  const validOrgIds = orgIds.filter((id) =>
    ORGANIZATIONS.some((org) => org.id === id)
  );
  const hasUnlistedOrganizationName = Boolean(
    input.unlistedOrganizationName?.trim()
  );

  // FR-1b: a non-blank unlisted organization name is a full alternative to
  // selecting a listed organization, so it skips both checks below
  // entirely — this preserves the exact original messages/behavior for
  // every case where no unlisted name is given.
  if (!hasUnlistedOrganizationName) {
    if (orgIds.length === 0) {
      errors.planningOrganizationIds = "Select at least one planning organization.";
    } else if (validOrgIds.length === 0) {
      errors.planningOrganizationIds =
        "None of the selected organizations are in the dataset.";
    }
  }

  if (!input.eventDescription?.trim()) {
    errors.eventDescription = "Describe the event.";
  }

  if (!input.goal?.trim()) {
    errors.goal = "Enter a goal for the event.";
  }

  if (!input.audience?.trim()) {
    errors.audience = "Enter the intended audience.";
  }

  return errors;
}

function combinedQueryText(input: PlanningSessionInput): string {
  return [input.eventDescription, input.goal, input.audience]
    .join(" ")
    .toLowerCase();
}

function matchedTags(queryText: string, tags: string[]): string[] {
  return tags.filter((tag) => queryText.includes(tag.toLowerCase()));
}

export interface CollaboratorMatch {
  organization: SampleOrganization;
  matchedTags: string[];
  explanation: string;
}

export interface CollaboratorResult {
  matches: CollaboratorMatch[];
  noMatchMessage?: string;
}

export function findCollaborators(
  input: PlanningSessionInput
): CollaboratorResult {
  const queryText = combinedQueryText(input);
  const planningOrgIds = new Set(input.planningOrganizationIds);
  // FR-1c: a typed, unverified organization name also excludes its
  // dataset namesake, the same as selecting it from the controlled list
  // would — a best-effort name match, not proof of affiliation.
  const unlistedOrgNameLower = input.unlistedOrganizationName
    ?.trim()
    .toLowerCase();

  const candidates = ORGANIZATIONS.filter((org) => {
    if (planningOrgIds.has(org.id)) {
      return false;
    }
    if (unlistedOrgNameLower && org.name.toLowerCase() === unlistedOrgNameLower) {
      return false;
    }
    return true;
  })
    .map((org) => {
      const tags = matchedTags(queryText, [
        ...org.topicTags,
        ...org.audienceTags,
      ]);
      return { organization: org, matchedTags: tags };
    })
    .filter((candidate) => candidate.matchedTags.length > 0)
    .sort((a, b) => b.matchedTags.length - a.matchedTags.length);

  if (candidates.length === 0) {
    return {
      matches: [],
      noMatchMessage:
        "No strong collaborator match was found in the available data for this event idea.",
    };
  }

  const matches: CollaboratorMatch[] = candidates.map((candidate) => ({
    organization: candidate.organization,
    matchedTags: candidate.matchedTags,
    explanation: `${candidate.organization.name} may be a good collaborator: ${candidate.organization.mission} Your event shares a focus on ${candidate.matchedTags.join(", ")}.`,
  }));

  return { matches };
}

export interface SimilarEventMatch {
  event: SampleEvent;
  hostOrganization: SampleOrganization | undefined;
  matchedTags: string[];
  explanation: string;
}

export interface SimilarEventResult {
  matches: SimilarEventMatch[];
  noMatchMessage?: string;
}

export function findSimilarEvents(
  input: PlanningSessionInput
): SimilarEventResult {
  const queryText = combinedQueryText(input);

  const candidates = EVENTS.map((event) => {
    const tags = matchedTags(queryText, [
      ...event.topicTags,
      ...event.audienceTags,
    ]);
    return { event, matchedTags: tags };
  })
    .filter((candidate) => candidate.matchedTags.length > 0)
    .sort((a, b) => b.matchedTags.length - a.matchedTags.length);

  if (candidates.length === 0) {
    return {
      matches: [],
      noMatchMessage:
        "No sufficiently similar events were found in the available data.",
    };
  }

  const matches: SimilarEventMatch[] = candidates.map((candidate) => ({
    event: candidate.event,
    hostOrganization: ORGANIZATIONS.find(
      (org) => org.id === candidate.event.hostOrganizationId
    ),
    matchedTags: candidate.matchedTags,
    explanation: `"${candidate.event.name}" is similar: ${candidate.event.description} It shares a focus on ${candidate.matchedTags.join(", ")} with your event idea.`,
  }));

  return { matches };
}
