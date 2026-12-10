// Isolated tests for the FR-14 timeframe/academic-year sort behavior in
// findSimilarEvents, using a small synthetic event set instead of the real
// dataset. This is necessary (not just convenient): the real 4-event
// dataset doesn't contain a pair of events whose relevance scores differ
// while also disagreeing on academic-year membership relative to a chosen
// reference date, so it can't by itself prove that topic relevance always
// outranks academic-year membership. See recommendation-engine.test.ts for
// behavior tested against the real dataset.
jest.mock("../dataset/events", () => ({
  EVENTS: [
    {
      id: "score-wins-wrong-year",
      name: "Score Wins Wrong Year",
      hostOrganizationId: "none",
      organizerConfirmed: true,
      description: "Highest relevance score, but outside the reference academic year.",
      date: "2025-01-01", // academic year 2024 (Aug 2024-Jul 2025)
      topicTags: ["alpha", "beta"],
      audienceTags: [],
      sourceUrl: "https://example.com/a",
      sourceName: "Test Source",
      verifiedDate: "2026-01-01",
    },
    {
      id: "lower-score-right-year",
      name: "Lower Score Right Year",
      hostOrganizationId: "none",
      organizerConfirmed: true,
      description: "Lower relevance score, inside the reference academic year.",
      date: "2026-09-01", // academic year 2026 (Aug 2026-Jul 2027)
      topicTags: ["gamma"],
      audienceTags: [],
      sourceUrl: "https://example.com/b",
      sourceName: "Test Source",
      verifiedDate: "2026-01-01",
    },
    {
      id: "tied-score-wrong-year",
      name: "Tied Score Wrong Year",
      hostOrganizationId: "none",
      organizerConfirmed: true,
      description: "Tied relevance score, outside the reference academic year.",
      date: "2025-06-01", // academic year 2024
      topicTags: ["delta", "epsilon"],
      audienceTags: [],
      sourceUrl: "https://example.com/c",
      sourceName: "Test Source",
      verifiedDate: "2026-01-01",
    },
    {
      id: "tied-score-right-year",
      name: "Tied Score Right Year",
      hostOrganizationId: "none",
      organizerConfirmed: true,
      description: "Tied relevance score, inside the reference academic year.",
      date: "2026-10-01", // academic year 2026
      topicTags: ["delta", "epsilon"],
      audienceTags: [],
      sourceUrl: "https://example.com/d",
      sourceName: "Test Source",
      verifiedDate: "2026-01-01",
    },
  ],
}));

import { findSimilarEvents } from "../recommendation-engine";

const now = new Date("2026-10-15T12:00:00-04:00"); // academic year 2026

const query = {
  planningOrganizationIds: [],
  eventDescription: "An event about alpha, beta, gamma, delta, and epsilon.",
  goal: "Cover alpha, beta, gamma, delta, and epsilon in depth.",
  audience: "Students interested in alpha, beta, gamma, delta, and epsilon.",
  timeframe: "2026-10-15", // same academic year as `now`, for a clean reference
};

describe("findSimilarEvents: academic-year prioritization never outranks topic relevance", () => {
  it("sorts the highest-scoring event first even though it's in a different academic year", () => {
    const result = findSimilarEvents(query, { now });
    const names = result.matches.map((m) => m.event.name);
    expect(names[0]).toBe("Score Wins Wrong Year");
  });

  it("only uses academic-year membership to break ties between equally-relevant events", () => {
    const result = findSimilarEvents(query, { now });
    const names = result.matches.map((m) => m.event.name);
    const tiedWrongYearIndex = names.indexOf("Tied Score Wrong Year");
    const tiedRightYearIndex = names.indexOf("Tied Score Right Year");
    const lowerScoreRightYearIndex = names.indexOf("Lower Score Right Year");
    expect(tiedWrongYearIndex).toBeGreaterThan(tiedRightYearIndex);
    expect(tiedWrongYearIndex).toBeGreaterThan(lowerScoreRightYearIndex);
  });

  it("marks each match's academic-year membership relative to the reference date", () => {
    const result = findSimilarEvents(query, { now });
    const byName = Object.fromEntries(
      result.matches.map((m) => [m.event.name, m.inReferenceAcademicYear])
    );
    expect(byName["Score Wins Wrong Year"]).toBe(false);
    expect(byName["Lower Score Right Year"]).toBe(true);
    expect(byName["Tied Score Wrong Year"]).toBe(false);
    expect(byName["Tied Score Right Year"]).toBe(true);
  });
});
