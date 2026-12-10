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
//
// Stage 3 (2026-12-11): implements FR-14 (previously an open TODO).
// `findSimilarEvents` now computes each event's past/upcoming status and
// an academic-year-based prioritization against a reference date — see
// that function and `./date-utils` for the full design (why dates are
// handled as plain strings, never `Date` objects, to stay immune to
// timezone shifting).

import { ORGANIZATIONS, SampleOrganization } from "./dataset/organizations";
import { EVENTS, SampleEvent } from "./dataset/events";
import {
  EventTimingStatus,
  getEventTimingStatus,
  getTodayIsoDate,
  isSameAcademicYear,
  parseTimeframe,
} from "./date-utils";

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

// Display-only: when two matched tags are the same synonym group (e.g.
// "artificial intelligence" and "ai"), an explanation naming both reads as
// three separate interests when there are really two — this collapses
// each synonym group down to its first-occurring member. Scoring is
// untouched: this only runs when building the explanation text, never
// when computing topicScore/totalScore or the matchedTags/
// matchedTopicTags fields callers actually receive.
export function dedupeSynonymTagsForDisplay(tags: string[]): string[] {
  const seenGroupKeys = new Set<string>();
  const deduped: string[] = [];
  for (const tag of tags) {
    const groupKey = synonymsFor(tag).slice().sort().join("|");
    if (seenGroupKeys.has(groupKey)) {
      continue;
    }
    seenGroupKeys.add(groupKey);
    deduped.push(tag);
  }
  return deduped;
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
    explanation: `${candidate.organization.name} may be a good collaborator: ${candidate.organization.mission} Your event shares a focus on ${dedupeSynonymTagsForDisplay(candidate.matchedTopicTags).join(", ")}.`,
  }));

  return { matches };
}

export interface SimilarEventMatch {
  event: SampleEvent;
  hostOrganization: SampleOrganization | undefined;
  matchedTags: string[];
  explanation: string;
  // Stage 3 (2026-12-11) additions — all computed fresh against the
  // current/reference date, never stored or hardcoded.
  status: EventTimingStatus;
  // True only when the user's timeframe parsed to an exact date that
  // equals this event's date. The only "timing overlap" ever stated
  // outright, since it needs no inference.
  isSameDayAsReferenceDate: boolean;
  // Whether this event falls in the same Aug 1-Jul 31 academic year as
  // the reference date (FR-14). Used as a secondary ordering tiebreaker
  // only — see findSimilarEvents below for why topic relevance stays
  // primary.
  inReferenceAcademicYear: boolean;
}

export interface SimilarEventResult {
  matches: SimilarEventMatch[];
  noMatchMessage?: string;
  // Set only when the user supplied a timeframe that could NOT be used
  // as an exact date (vague text, or a recognizable-but-invalid date) —
  // so the student is told plainly that today's date was used for
  // academic-year prioritization instead of guessing what they meant.
  // Never set when no timeframe was given at all, or when it parsed
  // successfully (the date itself, via isSameDayAsReferenceDate/
  // inReferenceAcademicYear on matches, speaks for itself in that case).
  timeframeNotice?: string;
}

export function findSimilarEvents(
  input: PlanningSessionInput,
  options?: { now?: Date }
): SimilarEventResult {
  const queryText = combinedQueryText(input);
  const today = getTodayIsoDate(options?.now);

  // FR-14: the reference date is the user's preferred timeframe when it
  // parses to an exact date, otherwise the current session date (today).
  // This always resolves to a concrete date — there's no "skip
  // prioritization" path — but a vague/invalid timeframe still produces an
  // honest notice to the student (never implying their original wording
  // was understood as a specific date).
  const timeframeParse = parseTimeframe(input.timeframe);
  const referenceDate =
    timeframeParse.status === "parsed" ? timeframeParse.isoDate : today;

  let timeframeNotice: string | undefined;
  if (timeframeParse.status === "invalid") {
    timeframeNotice = `The date in your timeframe ("${input.timeframe}") doesn't appear to be a valid calendar date, so today's date was used instead to prioritize similar events by academic year.`;
  } else if (timeframeParse.status === "unrecognized") {
    timeframeNotice = `Your timeframe ("${input.timeframe}") wasn't recognized as an exact date, so today's date was used instead to prioritize similar events by academic year.`;
  }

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
    // Topic/audience relevance is always the primary sort key. Academic-
    // year membership is only a tiebreaker for otherwise-equally-relevant
    // events — per the user's explicit decision that an event must not
    // outrank a more topically relevant one purely for being in the
    // "right" academic year. This satisfies FR-14 ("prioritize... over")
    // as ordering/emphasis among qualifying matches, not as a way to
    // outrank genuine relevance.
    .sort((a, b) => {
      if (b.totalScore !== a.totalScore) {
        return b.totalScore - a.totalScore;
      }
      const aInYear = a.event.date
        ? isSameAcademicYear(a.event.date, referenceDate)
        : false;
      const bInYear = b.event.date
        ? isSameAcademicYear(b.event.date, referenceDate)
        : false;
      return Number(bInYear) - Number(aInYear);
    });

  if (candidates.length === 0) {
    return {
      matches: [],
      noMatchMessage:
        "No sufficiently similar events were found in the available data.",
      timeframeNotice,
    };
  }

  const matches: SimilarEventMatch[] = candidates.map((candidate) => ({
    event: candidate.event,
    hostOrganization: ORGANIZATIONS.find(
      (org) => org.id === candidate.event.hostOrganizationId
    ),
    matchedTags: [...candidate.matchedTopicTags, ...candidate.matchedAudienceTags],
    explanation: `"${candidate.event.name}" is similar: ${candidate.event.description} It shares a focus on ${dedupeSynonymTagsForDisplay(candidate.matchedTopicTags).join(", ")} with your event idea.`,
    status: getEventTimingStatus(candidate.event.date, today),
    isSameDayAsReferenceDate:
      timeframeParse.status === "parsed" &&
      candidate.event.date === referenceDate,
    inReferenceAcademicYear: candidate.event.date
      ? isSameAcademicYear(candidate.event.date, referenceDate)
      : false,
  }));

  return { matches, timeframeNotice };
}

// --- Programming Gaps (Stage 4, 2026-12-11) --------------------------------
//
// FR-16/FR-20/FR-21 deliberately leave the comparison method and the
// "enough data" threshold as open implementation decisions. This is a
// dataset-wide snapshot of which event *themes* are documented more or less
// often — NOT scoped to the student's own event idea, unlike the
// collaborator/similar-event sections above. That's an intentional product
// decision (see docs/02-prd.md §7.4 amendment): this section answers "what
// does CuseCollab's own data show across all documented events", not "how
// does my idea compare". It uses a deliberately conservative, documented
// method suited to a small, exploratory dataset — never framed as a
// statistically validated measure of real Syracuse-wide programming.

// Topic tags that represent a specific programming theme/subject area, as
// opposed to a generic format, tone, or audience descriptor that happens to
// appear across many unrelated events (e.g. "social", "community") and
// would overstate how often any specific *kind* of programming actually
// occurs. A deliberately curated allowlist, not an automatic rule — to add
// a new theme, add its exact topicTags string here, and only once you've
// confirmed it names a specific subject/activity area rather than a
// generic descriptor. A tag left off this list is excluded from gap
// analysis by default (conservative: unreviewed tags don't count), but
// still participates normally in collaborator/event matching above — this
// list affects programming-gap analysis only.
export const GAP_ANALYSIS_ELIGIBLE_THEMES = [
  "psychology",
  "wellness",
  "mental health",
  "holidays",
  "academic",
  "study groups",
  "greek life",
  "recruitment",
  "student government",
];

// A theme needs at least this many documented events behind it to count as
// a real category worth comparing, not a single data point. Conservative
// and documented, like MIN_RELEVANCE_SCORE above — intentionally not tuned
// to make today's tiny dataset produce a dramatic result.
export const MIN_EVENTS_PER_GAP_THEME = 2;

// Need at least this many qualifying themes (see above) to make any
// comparison at all; below this, there's nothing to compare against.
export const MIN_QUALIFYING_GAP_THEMES = 2;

export interface ProgrammingGapThemeCount {
  theme: string;
  eventCount: number;
}

export type ProgrammingGapResult =
  | {
      status: "insufficient-data";
      totalEventsAnalyzed: number;
      themesConsidered: ProgrammingGapThemeCount[];
      explanation: string;
    }
  | {
      status: "no-clear-difference";
      totalEventsAnalyzed: number;
      themesConsidered: ProgrammingGapThemeCount[];
      qualifyingThemes: ProgrammingGapThemeCount[];
      explanation: string;
    }
  | {
      status: "observation";
      totalEventsAnalyzed: number;
      themesConsidered: ProgrammingGapThemeCount[];
      qualifyingThemes: ProgrammingGapThemeCount[];
      // Every theme tied at the minimum qualifying count — see the
      // deterministic-tie-handling note below for why this is never
      // narrowed to a single theme.
      leastFrequentThemes: ProgrammingGapThemeCount[];
      mostFrequentCount: number;
      explanation: string;
    };

const OVERLAP_CAVEAT =
  "Events can have more than one theme, so these counts aren't mutually exclusive.";

function gapScopeCaveat(totalEventsAnalyzed: number): string {
  return `This reflects only the ${totalEventsAnalyzed} event(s) documented in CuseCollab's dataset, not a complete record of Syracuse programming.`;
}

// Dataset-wide snapshot, not scoped to any particular planning session's
// event idea — see the file-level comment above. Accepts an optional
// events override so tests can exercise insufficient-data/tied/clear-gap
// scenarios without needing to edit the real dataset.
export function findProgrammingGaps(
  eventsOverride: SampleEvent[] = EVENTS
): ProgrammingGapResult {
  const totalEventsAnalyzed = eventsOverride.length;

  const counts = new Map<string, number>();
  for (const event of eventsOverride) {
    for (const tag of event.topicTags) {
      const lower = tag.toLowerCase();
      if (!GAP_ANALYSIS_ELIGIBLE_THEMES.includes(lower)) {
        continue;
      }
      counts.set(lower, (counts.get(lower) ?? 0) + 1);
    }
  }

  // Sorted alphabetically for deterministic, stable output order —
  // independent of dataset insertion order.
  const themesConsidered: ProgrammingGapThemeCount[] = Array.from(
    counts.entries()
  )
    .map(([theme, eventCount]) => ({ theme, eventCount }))
    .sort((a, b) => a.theme.localeCompare(b.theme));

  const qualifyingThemes = themesConsidered.filter(
    (t) => t.eventCount >= MIN_EVENTS_PER_GAP_THEME
  );

  if (qualifyingThemes.length < MIN_QUALIFYING_GAP_THEMES) {
    return {
      status: "insufficient-data",
      totalEventsAnalyzed,
      themesConsidered,
      explanation: `CuseCollab's dataset currently has ${totalEventsAnalyzed} documented event(s). Comparing programming themes needs at least ${MIN_QUALIFYING_GAP_THEMES} themes with at least ${MIN_EVENTS_PER_GAP_THEME} events each, and there isn't enough data for that yet. ${OVERLAP_CAVEAT} ${gapScopeCaveat(totalEventsAnalyzed)} This is a conservative threshold chosen for this small, exploratory dataset — not a statistically validated measure of campus-wide programming.`,
    };
  }

  const qualifyingCounts = qualifyingThemes.map((t) => t.eventCount);
  const minCount = Math.min(...qualifyingCounts);
  const maxCount = Math.max(...qualifyingCounts);
  const qualifyingSummary = qualifyingThemes
    .map((t) => `${t.theme} (${t.eventCount})`)
    .join(", ");

  if (minCount === maxCount) {
    return {
      status: "no-clear-difference",
      totalEventsAnalyzed,
      themesConsidered,
      qualifyingThemes,
      explanation: `Among the themes with enough data to compare — ${qualifyingSummary} — none appears clearly less common than the others right now; they're tied at ${minCount} event(s) each. ${OVERLAP_CAVEAT} ${gapScopeCaveat(totalEventsAnalyzed)}`,
    };
  }

  // Deterministic tie handling: report every theme tied at the minimum
  // qualifying count (never arbitrarily pick just one of them), already in
  // alphabetical order via themesConsidered's sort above.
  const leastFrequentThemes = qualifyingThemes.filter(
    (t) => t.eventCount === minCount
  );
  const mostFrequentThemes = qualifyingThemes.filter(
    (t) => t.eventCount === maxCount
  );
  const leastNames = leastFrequentThemes.map((t) => t.theme).join(", ");
  const mostNames = mostFrequentThemes.map((t) => t.theme).join(", ");

  return {
    status: "observation",
    totalEventsAnalyzed,
    themesConsidered,
    qualifyingThemes,
    leastFrequentThemes,
    mostFrequentCount: maxCount,
    // Phrasing per FR-20/FR-17/FR-18/FR-19: a data-scoped observation
    // ("in CuseCollab's documented events"), never a definitive claim
    // about Syracuse-wide programming or uniqueness.
    explanation: `${leastNames} ${leastFrequentThemes.length === 1 ? "appears" : "appear"} less frequently in CuseCollab's documented events (${minCount} event(s)) than ${mostNames} (${maxCount} event(s)). ${OVERLAP_CAVEAT} ${gapScopeCaveat(totalEventsAnalyzed)}`,
  };
}
