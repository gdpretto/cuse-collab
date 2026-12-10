// Tests for findProgrammingGaps (Stage 4): a deterministic, dataset-wide
// comparison of event *themes*, deliberately separate from the
// personalized collaborator/similar-event matching tested elsewhere. Most
// cases use a small synthetic event list (via the `eventsOverride`
// parameter) so insufficient-data/tied/clear-gap scenarios can be
// constructed directly, without depending on — or distorting — the real
// dataset. See recommendation-engine.test.ts for the check against the
// real dataset.
import {
  findProgrammingGaps,
  GAP_ANALYSIS_ELIGIBLE_THEMES,
  MIN_EVENTS_PER_GAP_THEME,
  MIN_QUALIFYING_GAP_THEMES,
} from "../recommendation-engine";
import { EVENTS, SampleEvent } from "../dataset/events";

function makeEvent(id: string, topicTags: string[]): SampleEvent {
  return {
    id,
    name: id,
    hostOrganizationId: "placeholder-org",
    organizerConfirmed: true,
    description: "Synthetic test fixture event.",
    topicTags,
    audienceTags: [],
    sourceUrl: "https://example.com",
    sourceName: "Synthetic test fixture",
    verifiedDate: "2026-01-01",
  };
}

describe("findProgrammingGaps: eligible-theme filtering excludes generic tags", () => {
  it("never counts a generic format/audience tag like 'social' as a theme, even if it's everywhere", () => {
    expect(GAP_ANALYSIS_ELIGIBLE_THEMES).not.toContain("social");
    expect(GAP_ANALYSIS_ELIGIBLE_THEMES).not.toContain("community");
    expect(GAP_ANALYSIS_ELIGIBLE_THEMES).not.toContain("all students");

    const events = Array.from({ length: 10 }, (_, i) =>
      makeEvent(`social-${i}`, ["social", "community"])
    );
    const result = findProgrammingGaps(events);
    expect(result.status).toBe("insufficient-data");
    expect(result.themesConsidered).toEqual([]);
  });
});

describe("findProgrammingGaps: insufficient-data vs. no-clear-difference are distinct outcomes", () => {
  it("reports insufficient-data when only one theme ever qualifies", () => {
    const events = [
      makeEvent("e1", ["wellness"]),
      makeEvent("e2", ["wellness"]),
      makeEvent("e3", ["wellness"]),
    ];
    const result = findProgrammingGaps(events);
    expect(result.status).toBe("insufficient-data");
    expect(result.totalEventsAnalyzed).toBe(3);
    // The theme is still shown, just not enough to compare against.
    expect(result.themesConsidered).toEqual([{ theme: "wellness", eventCount: 3 }]);
  });

  it("reports insufficient-data when two themes exist but neither meets the per-theme minimum", () => {
    const events = [makeEvent("e1", ["wellness"]), makeEvent("e2", ["academic"])];
    const result = findProgrammingGaps(events);
    expect(result.status).toBe("insufficient-data");
    expect(result.themesConsidered).toEqual([
      { theme: "academic", eventCount: 1 },
      { theme: "wellness", eventCount: 1 },
    ]);
  });

  it("reports no-clear-difference (not insufficient-data) when enough themes qualify but are tied", () => {
    const events = [
      makeEvent("e1", ["wellness"]),
      makeEvent("e2", ["wellness"]),
      makeEvent("e3", ["academic"]),
      makeEvent("e4", ["academic"]),
    ];
    const result = findProgrammingGaps(events);
    expect(result.status).toBe("no-clear-difference");
    if (result.status === "no-clear-difference") {
      expect(result.qualifyingThemes).toEqual([
        { theme: "academic", eventCount: 2 },
        { theme: "wellness", eventCount: 2 },
      ]);
    }
    expect(result.explanation).not.toMatch(/\bgap\b/i);
    expect(result.explanation).not.toContain("unique");
  });
});

describe("findProgrammingGaps: a genuine observation when qualifying themes differ", () => {
  it("names the least-frequent qualifying theme, phrased as a data-scoped observation", () => {
    const events = [
      makeEvent("e1", ["academic"]),
      makeEvent("e2", ["academic"]),
      makeEvent("e3", ["academic"]),
      makeEvent("e4", ["academic"]),
      makeEvent("e5", ["wellness"]),
      makeEvent("e6", ["wellness"]),
    ];
    const result = findProgrammingGaps(events);
    expect(result.status).toBe("observation");
    if (result.status === "observation") {
      expect(result.leastFrequentThemes).toEqual([
        { theme: "wellness", eventCount: 2 },
      ]);
      expect(result.mostFrequentCount).toBe(4);
    }
    // FR-20: a data-scoped observation, not an absolute/definitive claim.
    expect(result.explanation).toMatch(/CuseCollab's documented events/);
    // FR-17/FR-18/FR-19: never implies uniqueness, that no one has done
    // this, or that the dataset covers all of Syracuse.
    expect(result.explanation.toLowerCase()).not.toContain("unique");
    expect(result.explanation.toLowerCase()).not.toContain("no one");
    expect(result.explanation).toMatch(/not a complete record/i);
  });

  it("breaks ties among the least-frequent qualifying themes deterministically, by reporting all of them alphabetically", () => {
    const events = [
      makeEvent("e1", ["academic"]),
      makeEvent("e2", ["academic"]),
      makeEvent("e3", ["academic"]),
      makeEvent("e4", ["academic"]),
      makeEvent("e5", ["academic"]),
      makeEvent("e6", ["wellness"]),
      makeEvent("e7", ["wellness"]),
      makeEvent("e8", ["mental health"]),
      makeEvent("e9", ["mental health"]),
    ];
    const result = findProgrammingGaps(events);
    expect(result.status).toBe("observation");
    if (result.status === "observation") {
      // "mental health" and "wellness" are tied at 2 — both are reported,
      // never an arbitrary single pick — in alphabetical order.
      expect(result.leastFrequentThemes).toEqual([
        { theme: "mental health", eventCount: 2 },
        { theme: "wellness", eventCount: 2 },
      ]);
    }
  });
});

describe("findProgrammingGaps: overlapping tags are not double-counted as separate events", () => {
  it("counts total events analyzed as event count, not tag occurrences, and credits one event toward every eligible tag it carries", () => {
    const events = [
      makeEvent("e1", ["wellness", "academic"]),
      makeEvent("e2", ["wellness"]),
      makeEvent("e3", ["academic"]),
    ];
    const result = findProgrammingGaps(events);
    expect(result.totalEventsAnalyzed).toBe(3);
    expect(result.themesConsidered).toEqual([
      { theme: "academic", eventCount: 2 },
      { theme: "wellness", eventCount: 2 },
    ]);
    expect(result.explanation).toMatch(/more than one theme/);
  });
});

describe("findProgrammingGaps: documented, conservative thresholds behave as boundaries", () => {
  it("a theme with exactly MIN_EVENTS_PER_GAP_THEME events qualifies; one fewer does not", () => {
    expect(MIN_EVENTS_PER_GAP_THEME).toBe(2);
    const justEnough = Array.from({ length: MIN_EVENTS_PER_GAP_THEME }, (_, i) =>
      makeEvent(`enough-${i}`, ["wellness"])
    );
    const oneShort = Array.from(
      { length: MIN_EVENTS_PER_GAP_THEME - 1 },
      (_, i) => makeEvent(`short-${i}`, ["academic"])
    );
    const result = findProgrammingGaps([...justEnough, ...oneShort]);
    // Only "wellness" qualifies; MIN_QUALIFYING_GAP_THEMES (2) isn't met,
    // so this is still insufficient-data overall...
    expect(MIN_QUALIFYING_GAP_THEMES).toBe(2);
    expect(result.status).toBe("insufficient-data");
    // ...but the per-theme boundary itself is visible in the raw counts.
    expect(result.themesConsidered).toContainEqual({
      theme: "wellness",
      eventCount: MIN_EVENTS_PER_GAP_THEME,
    });
    expect(result.themesConsidered).toContainEqual({
      theme: "academic",
      eventCount: MIN_EVENTS_PER_GAP_THEME - 1,
    });
  });
});

describe("findProgrammingGaps: adding or removing events changes the result predictably", () => {
  it("moves from insufficient-data to no-clear-difference to observation as events are added", () => {
    const onlyOneTheme = [makeEvent("e1", ["wellness"]), makeEvent("e2", ["wellness"])];
    expect(findProgrammingGaps(onlyOneTheme).status).toBe("insufficient-data");

    const tied = [...onlyOneTheme, makeEvent("e3", ["academic"]), makeEvent("e4", ["academic"])];
    expect(findProgrammingGaps(tied).status).toBe("no-clear-difference");

    const broken = [...tied, makeEvent("e5", ["academic"])];
    const result = findProgrammingGaps(broken);
    expect(result.status).toBe("observation");
    if (result.status === "observation") {
      expect(result.leastFrequentThemes).toEqual([{ theme: "wellness", eventCount: 2 }]);
    }
  });

  it("removing events can turn an observation back into no-clear-difference or insufficient-data", () => {
    const withGap = [
      makeEvent("e1", ["academic"]),
      makeEvent("e2", ["academic"]),
      makeEvent("e3", ["academic"]),
      makeEvent("e4", ["wellness"]),
      makeEvent("e5", ["wellness"]),
    ];
    expect(findProgrammingGaps(withGap).status).toBe("observation");

    const afterRemovingOneAcademicEvent = withGap.filter((e) => e.id !== "e3");
    expect(findProgrammingGaps(afterRemovingOneAcademicEvent).status).toBe(
      "no-clear-difference"
    );

    const afterRemovingAWholeTheme = afterRemovingOneAcademicEvent.filter(
      (e) => !e.topicTags.includes("academic")
    );
    expect(findProgrammingGaps(afterRemovingAWholeTheme).status).toBe(
      "insufficient-data"
    );
  });
});

describe("findProgrammingGaps: against the real, current dataset", () => {
  it("reflects today's real 4-event dataset honestly (currently tied, not a fabricated gap)", () => {
    const result = findProgrammingGaps();
    expect(result.totalEventsAnalyzed).toBe(EVENTS.length);
    // psychology and wellness are each real, sourced events' topic tags
    // appearing on exactly 2 of the 4 real events today — see
    // lib/dataset/events.ts. This assertion is intentionally tied to the
    // real dataset so it breaks (visibly, not silently) if that dataset
    // changes in a way that affects this conclusion.
    expect(result.status).toBe("no-clear-difference");
    if (result.status === "no-clear-difference") {
      expect(result.qualifyingThemes).toEqual([
        { theme: "psychology", eventCount: 2 },
        { theme: "wellness", eventCount: 2 },
      ]);
    }
  });
});
