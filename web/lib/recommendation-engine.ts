// Deterministic, rule-based matching only — no ML/embeddings, per
// CLAUDE.md ("Recommendation System") and docs/02-prd.md §13 item 2, which
// leaves the exact technique open but requires it to be explainable and
// testable.
//
// Stage 2 (2026-12-10): replaced the original "count how many tags appear
// as a substring" matcher. That approach had two real, observed problems
// against the live dataset:
//
// 1. A generic, widely-shared tag (e.g. "social", or the audience tag
//    "all students", present on 19 of 20 organizations) counted exactly
//    as much as a tag only one organization has (e.g. "artificial
//    intelligence"). A community-service/cultural-fundraiser query
//    matched 19 of 20 organizations purely because almost everyone
//    shares "all students" — not a useful result.
// 2. Plain substring containment, not whole-word matching, let short
//    tags match inside unrelated words — e.g. the tag "ai" matched
//    inside "raising" and "fundraiser" (`fundr-ai-ser`), which is how an
//    unrelated AI club could appear in a fundraiser recommendation.
//
// The replacement below fixes both: tags are weighted by how many
// organizations/events actually share them (a tag everyone has is
// treated as weak evidence; a tag only one org has is treated as strong
// evidence), matching requires a whole word/phrase boundary, and a
// minimum relevance score must be cleared before a match counts at all.
// This keeps the rule fully deterministic and explainable — every score
// is just "how rare is this shared interest across the dataset", nothing
// learned or inferred — while directly fixing the two problems above.
// See docs/test-plan.md for the before/after scenario comparisons that
// motivated this.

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

// A minimum summed topic-tag relevance an organization/event must reach
// before it counts as a match at all. In plain terms: 1.0 is roughly
// equivalent to "shares one topic that no other organization in the
// dataset also claims" (full weight) or "shares two topics each held by
// about half as many organizations" — see `tagWeight` below for exactly
// how a tag's weight is computed. Kept as one named, documented constant
// rather than an inline number so it's easy to find and reconsider.
//
// This number is NOT tuned to today's 20-organization dataset size in a
// way that silently breaks as the dataset grows — `tagWeight` recomputes
// every tag's weight from whatever organizations/events currently exist
// each time matching runs, so adding organizations shifts individual
// weights (a tag that used to be unique may now be shared) without
// requiring this threshold to change. See
// `lib/__tests__/recommendation-engine.test.ts` ("dataset growth") for a
// worked example of exactly how adding an organization changes weights.
export const MIN_RELEVANCE_SCORE = 1;

// Deliberately small, explicit list of known-equivalent phrasings for
// tags that actually exist in this dataset — NOT a general synonym
// dictionary or embedding-based similarity. Each group only exists
// because we manually confirmed both phrasings refer to the same
// documented, real-world interest (e.g. United AI's own description
// uses both "AI" and "artificial intelligence" interchangeably). Adding
// a group here is a deliberate data decision, not automatic inference —
// the engine does not "understand" synonyms in general.
const TAG_SYNONYM_GROUPS: string[][] = [["ai", "artificial intelligence"]];

function synonymsFor(tag: string): string[] {
  const lower = tag.toLowerCase();
  const group = TAG_SYNONYM_GROUPS.find((g) => g.includes(lower));
  return group ?? [lower];
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Whole word/phrase match, not bare substring — see Stage 2 note above
// for the false-positive ("ai" inside "fundraiser") this specifically
// fixes.
function queryHasTag(queryText: string, tag: string): boolean {
  return synonymsFor(tag).some((term) =>
    new RegExp(`\\b${escapeRegExp(term)}\\b`).test(queryText)
  );
}

// How many of the given items (organizations or events) carry each tag.
// Recomputed from whatever the current dataset is every time matching
// runs — never cached or hardcoded — so it reflects the dataset as it
// actually exists right now, including after it grows.
// Exported (alongside `tagWeight` below) so tests can verify, against a
// synthetic dataset, exactly how adding organizations shifts weights —
// without needing to edit the real dataset file to prove it.
export function buildTagDocumentFrequency(
  items: { topicTags: string[]; audienceTags: string[] }[],
  tagKey: "topicTags" | "audienceTags"
): Map<string, number> {
  const frequency = new Map<string, number>();
  for (const item of items) {
    for (const tag of item[tagKey]) {
      const lower = tag.toLowerCase();
      frequency.set(lower, (frequency.get(lower) ?? 0) + 1);
    }
  }
  return frequency;
}

// A tag shared by only one item is maximally specific evidence (weight
// 1); a tag shared by every item is nearly worthless as evidence (weight
// close to 0). This is the whole fix for "all students" / "social"
// counting as much as "artificial intelligence" did under the old
// substring-count approach.
export function tagWeight(tag: string, documentFrequency: Map<string, number>): number {
  const frequency = documentFrequency.get(tag.toLowerCase()) ?? 1;
  return 1 / frequency;
}

interface TagScore {
  matchedTopicTags: string[];
  matchedAudienceTags: string[];
  topicScore: number;
  audienceScore: number;
  totalScore: number;
}

// Scores one candidate's topic/audience tags against the query text.
// Audience evidence (`audienceScore`) is only meaningful once there is
// already qualifying topic evidence — it re-ranks matches, it never
// creates one by itself. Callers enforce the MIN_RELEVANCE_SCORE
// threshold on `topicScore` specifically, not on `totalScore`.
function scoreTags(
  queryText: string,
  topicTags: string[],
  audienceTags: string[],
  topicDocumentFrequency: Map<string, number>,
  audienceDocumentFrequency: Map<string, number>
): TagScore {
  const matchedTopicTags = topicTags.filter((tag) => queryHasTag(queryText, tag));
  const matchedAudienceTags = audienceTags.filter((tag) =>
    queryHasTag(queryText, tag)
  );
  const topicScore = matchedTopicTags.reduce(
    (sum, tag) => sum + tagWeight(tag, topicDocumentFrequency),
    0
  );
  const audienceScore = matchedAudienceTags.reduce(
    (sum, tag) => sum + tagWeight(tag, audienceDocumentFrequency),
    0
  );
  return {
    matchedTopicTags,
    matchedAudienceTags,
    topicScore,
    audienceScore,
    totalScore: topicScore + audienceScore,
  };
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

  const eligibleOrganizations = ORGANIZATIONS.filter((org) => {
    if (planningOrgIds.has(org.id)) {
      return false;
    }
    if (unlistedOrgNameLower && org.name.toLowerCase() === unlistedOrgNameLower) {
      return false;
    }
    return true;
  });

  // Document frequency is computed across the FULL dataset, not just the
  // eligible-for-this-request subset. A tag's weight is a property of the
  // dataset (how rare is this interest, period), not of who happens to be
  // excluded from a particular request — excluding the planning
  // organization or an unlisted-name match should only change which
  // candidates are considered, never how any tag is weighted. (An earlier
  // version of this computed frequency from `eligibleOrganizations` and
  // it produced exactly the unpredictable behavior this comment warns
  // against: excluding one organization could make a shared tag look
  // artificially rare and let an unrelated organization clear the
  // threshold.)
  const topicDocumentFrequency = buildTagDocumentFrequency(
    ORGANIZATIONS,
    "topicTags"
  );
  const audienceDocumentFrequency = buildTagDocumentFrequency(
    ORGANIZATIONS,
    "audienceTags"
  );

  const candidates = eligibleOrganizations
    .map((org) => ({
      organization: org,
      ...scoreTags(
        queryText,
        org.topicTags,
        org.audienceTags,
        topicDocumentFrequency,
        audienceDocumentFrequency
      ),
    }))
    .filter((candidate) => candidate.topicScore >= MIN_RELEVANCE_SCORE)
    .sort((a, b) => b.totalScore - a.totalScore);

  if (candidates.length === 0) {
    return {
      matches: [],
      noMatchMessage:
        "No strong collaborator match was found in the available data for this event idea.",
    };
  }

  const matches: CollaboratorMatch[] = candidates.map((candidate) => ({
    organization: candidate.organization,
    matchedTags: [...candidate.matchedTopicTags, ...candidate.matchedAudienceTags],
    // Student-friendly explanation: names the actual shared interests
    // (topics only — audience overlap like "all students" isn't cited
    // as a reason, even though it may have affected ranking), not a raw
    // score.
    explanation: `${candidate.organization.name} may be a good collaborator: ${candidate.organization.mission} Your event shares a focus on ${candidate.matchedTopicTags.join(", ")}.`,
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

  const topicDocumentFrequency = buildTagDocumentFrequency(EVENTS, "topicTags");
  const audienceDocumentFrequency = buildTagDocumentFrequency(
    EVENTS,
    "audienceTags"
  );

  const candidates = EVENTS.map((event) => ({
    event,
    ...scoreTags(
      queryText,
      event.topicTags,
      event.audienceTags,
      topicDocumentFrequency,
      audienceDocumentFrequency
    ),
  }))
    .filter((candidate) => candidate.topicScore >= MIN_RELEVANCE_SCORE)
    .sort((a, b) => b.totalScore - a.totalScore);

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
    matchedTags: [...candidate.matchedTopicTags, ...candidate.matchedAudienceTags],
    explanation: `"${candidate.event.name}" is similar: ${candidate.event.description} It shares a focus on ${candidate.matchedTopicTags.join(", ")} with your event idea.`,
  }));

  return { matches };
}
