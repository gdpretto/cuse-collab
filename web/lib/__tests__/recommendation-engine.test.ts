import {
  buildTagDocumentFrequency,
  dedupeSynonymTagsForDisplay,
  findCollaborators,
  findSimilarEvents,
  tagWeight,
  validatePlanningSession,
} from "../recommendation-engine";

// Genuinely different event ideas (plus a true no-match case), built
// against the real, sourced organizations/events in
// lib/dataset/organizations.ts and events.ts — chosen specifically to
// prove the engine surfaces *different* relevant results per idea rather
// than recommending the same clubs repeatedly, and to exercise the
// Stage 2 weighted-relevance scoring (see recommendation-engine.ts's
// header comment for why substring-count matching was replaced).

const aiHackathonInput = {
  planningOrganizationIds: ["orangeseeds"],
  eventDescription:
    "A hackathon exploring how artificial intelligence tools can help students across majors, with mentorship from industry professionals.",
  goal: "Build AI literacy and give students hands-on experience with AI tools.",
  audience: "Students interested in technology and innovation.",
};

const psychStudySupportInput = {
  planningOrganizationIds: ["orangeseeds"],
  eventDescription:
    "A peer study support group for psychology students to de-stress and prepare together before finals.",
  goal: "Support student wellness and academic success during a stressful period.",
  audience: "Psychology students.",
};

const greekRecruitmentInput = {
  planningOrganizationIds: ["orangeseeds"],
  eventDescription:
    "A spring recruitment mixer to welcome new members to fraternity and sorority life with social activities.",
  goal: "Introduce incoming students to Greek life and build community.",
  audience: "Students interested in Greek life.",
};

const communityServiceCulturalFundraiserInput = {
  planningOrganizationIds: ["orangeseeds"],
  eventDescription:
    "A community service and cultural fundraiser night celebrating heritage while raising money for a scholarship program.",
  goal: "Raise funds for underrepresented students and celebrate cultural heritage through service.",
  audience: "All students interested in community service and cultural programming.",
};

// A Greek-letter chapter (not an RSO) is the planning organization here,
// to prove the engine recommends across that category line rather than
// only within it — Lambda Theta Alpha's real, documented interests
// (activism, cultural programming, volunteering) genuinely overlap with
// Food Recovery Network's (food recovery, hunger relief, volunteering),
// an ordinary RSO.
const greekRsoCrossCollabInput = {
  planningOrganizationIds: ["lambda-theta-alpha"],
  eventDescription:
    "A volunteer day pairing a cultural heritage club with a hunger-relief food recovery effort, combining activism with hands-on food recovery volunteering.",
  goal: "Channel cultural activism into direct food recovery volunteering for the Syracuse community.",
  audience: "Students interested in cultural activism and hunger relief volunteering.",
};

const noMatchInput = {
  planningOrganizationIds: ["orangeseeds"],
  eventDescription:
    "An actuarial science certification prep workshop for finance majors.",
  goal: "Help finance majors prepare for actuarial exams.",
  audience: "Finance and actuarial science majors.",
};

describe("validatePlanningSession (US-01 acceptance criteria)", () => {
  it("passes with all required fields present", () => {
    expect(validatePlanningSession(aiHackathonInput)).toEqual({});
  });

  it("requires at least one planning organization", () => {
    const errors = validatePlanningSession({
      ...aiHackathonInput,
      planningOrganizationIds: [],
    });
    expect(errors.planningOrganizationIds).toBe(
      "Select at least one planning organization."
    );
  });

  it.each([
    ["eventDescription", { ...aiHackathonInput, eventDescription: "" }],
    ["goal", { ...aiHackathonInput, goal: "" }],
    ["audience", { ...aiHackathonInput, audience: "" }],
  ])(
    "names %s when it is blank (FR-4: identify exactly which fields are missing)",
    (field, input) => {
      const errors = validatePlanningSession(input);
      expect(errors).toHaveProperty(field);
    }
  );

  it("treats a whitespace-only field as missing (FR-4a)", () => {
    const errors = validatePlanningSession({
      ...aiHackathonInput,
      eventDescription: "   ",
    });
    expect(errors.eventDescription).toBeDefined();
  });

  it("rejects a completely empty input with every field missing", () => {
    const errors = validatePlanningSession({});
    expect(errors.planningOrganizationIds).toBeDefined();
    expect(errors.eventDescription).toBeDefined();
    expect(errors.goal).toBeDefined();
    expect(errors.audience).toBeDefined();
  });

  it("rejects an organization id that doesn't exist in the dataset", () => {
    const errors = validatePlanningSession({
      ...aiHackathonInput,
      planningOrganizationIds: ["not-a-real-org-id"],
    });
    expect(errors.planningOrganizationIds).toBe(
      "None of the selected organizations are in the dataset."
    );
  });

  it("accepts multiple planning organizations (US-01: one or more)", () => {
    const errors = validatePlanningSession({
      ...aiHackathonInput,
      planningOrganizationIds: ["orangeseeds", "united-ai"],
    });
    expect(errors).toEqual({});
  });

  it("accepts an unlisted organization name with no listed organizations at all (FR-1b)", () => {
    const errors = validatePlanningSession({
      ...aiHackathonInput,
      planningOrganizationIds: [],
      unlistedOrganizationName: "Totally Unlisted Club",
    });
    expect(errors).toEqual({});
  });

  it("still requires something when neither a listed org nor an unlisted name is given (FR-1 unchanged)", () => {
    const errors = validatePlanningSession({
      ...aiHackathonInput,
      planningOrganizationIds: [],
      unlistedOrganizationName: "   ",
    });
    expect(errors.planningOrganizationIds).toBe(
      "Select at least one planning organization."
    );
  });
});

describe("findCollaborators (US-02): weighted relevance scoring", () => {
  it("an AI hackathon idea surfaces only United AI, not organizations that share one generic tag", () => {
    const result = findCollaborators(aiHackathonInput);
    const names = result.matches.map((m) => m.organization.name);
    // Under the old substring-count matcher, Orange Remote Control
    // Association and Women in Sports Club also appeared here on the
    // single generic tags "technology" and "mentorship" respectively —
    // below the minimum relevance score, they're correctly excluded now.
    expect(names).toEqual(["United AI"]);
  });

  it("a psychology study-support idea surfaces only Psychology Club", () => {
    const result = findCollaborators(psychStudySupportInput);
    const names = result.matches.map((m) => m.organization.name);
    expect(names).toEqual(["Psychology Club"]);
  });

  it("a Greek life recruitment idea surfaces IFC and Panhellenic, and no longer the generic-word false positives", () => {
    const result = findCollaborators(greekRecruitmentInput);
    const names = result.matches.map((m) => m.organization.name);
    expect(names).toEqual(
      expect.arrayContaining(["Interfraternity Council (IFC)", "Panhellenic Council"])
    );
    expect(names).toHaveLength(2);
    // Previously matched on the single generic word "social" alone —
    // the exact false positive Stage 2 was built to fix.
    expect(names).not.toContain("Syrvivor");
    expect(names).not.toContain("Psychology Club");
    expect(names).not.toContain("United AI");
  });

  it("a community-service/cultural fundraiser idea no longer matches almost the entire dataset", () => {
    const result = findCollaborators(communityServiceCulturalFundraiserInput);
    const names = result.matches.map((m) => m.organization.name);
    // Under the old matcher this query matched 19 of the 20 organizations,
    // because nearly every organization shares the generic audience tag
    // "all students". Only organizations with genuine, specific overlap
    // (service + scholarship + cultural programming) qualify now.
    expect(names.length).toBeLessThan(5);
    expect(names).toEqual(
      expect.arrayContaining([
        "Alpha Kappa Alpha Sorority, Inc.",
        "Lambda Theta Alpha Sorority",
        "alpha Kappa Delta Phi Sorority",
      ])
    );
    // The old matcher also surfaced United AI here, purely because the
    // tag "ai" matched as a bare substring inside "fundraiser" / "raising"
    // — the whole-word-matching fix removes this false positive.
    expect(names).not.toContain("United AI");
  });

  it("a Greek-letter chapter planning an event is recommended a real RSO collaborator based on shared interests, not shared category", () => {
    const result = findCollaborators(greekRsoCrossCollabInput);
    const names = result.matches.map((m) => m.organization.name);
    expect(names).toContain("Food Recovery Network at ESF and Syracuse University");
    // The planning organization is itself a Greek-letter chapter and is
    // correctly excluded from its own recommendations (FR-7), proving
    // this is a genuine cross-category match, not a same-category one.
    expect(names).not.toContain("Lambda Theta Alpha Sorority");
  });

  it("recognizes a documented abbreviation/synonym pair (AI <-> artificial intelligence) without needing the exact dataset wording", () => {
    const result = findCollaborators({
      planningOrganizationIds: ["orangeseeds"],
      eventDescription: "A hands-on AI build night for curious students.",
      goal: "Introduce students to practical AI applications through short projects.",
      audience: "Students curious about emerging technology.",
    });
    const unitedAi = result.matches.find((m) => m.organization.name === "United AI");
    expect(unitedAi).toBeDefined();
    // The query never says "artificial intelligence" literally — this
    // only matches because of the explicit, documented ai <-> artificial
    // intelligence synonym group, not because the engine infers meaning.
    expect(unitedAi!.matchedTags).toContain("artificial intelligence");
  });

  it("regression: a synonym pair matching together never reads as two separate interests in the explanation", () => {
    // Both "artificial intelligence" and "ai" are in United AI's own
    // topicTags and both appear in this query, so matchedTopicTags
    // legitimately contains both — but the student-facing explanation
    // should name the shared interest once, not twice, since they're the
    // same documented synonym group.
    const result = findCollaborators(aiHackathonInput);
    const unitedAi = result.matches.find((m) => m.organization.name === "United AI");
    expect(unitedAi).toBeDefined();
    expect(unitedAi!.matchedTags).toEqual(
      expect.arrayContaining(["artificial intelligence", "ai"])
    );
    expect(unitedAi!.explanation).toContain(
      "Your event shares a focus on artificial intelligence, technology"
    );
    expect(unitedAi!.explanation).not.toMatch(/artificial intelligence,\s*ai\b/);
  });

  it("the different ideas do not all return the same set of organizations", () => {
    const aiNames = findCollaborators(aiHackathonInput).matches.map(
      (m) => m.organization.name
    );
    const psychNames = findCollaborators(psychStudySupportInput).matches.map(
      (m) => m.organization.name
    );
    const greekNames = findCollaborators(greekRecruitmentInput).matches.map(
      (m) => m.organization.name
    );
    expect(aiNames).not.toEqual(psychNames);
    expect(psychNames).not.toEqual(greekNames);
    expect(aiNames).not.toEqual(greekNames);
  });

  it("excludes the planning organization(s) from its own recommendations (FR-7)", () => {
    const result = findCollaborators({
      ...psychStudySupportInput,
      planningOrganizationIds: ["psychology-club"],
    });
    const names = result.matches.map((m) => m.organization.name);
    expect(names).not.toContain("Psychology Club");
  });

  it("excludes a dataset organization whose name matches a typed unlisted organization name, case-insensitively (FR-1c)", () => {
    const result = findCollaborators({
      ...psychStudySupportInput,
      planningOrganizationIds: [],
      unlistedOrganizationName: "psychology club", // different case than "Psychology Club"
    });
    const names = result.matches.map((m) => m.organization.name);
    expect(names).not.toContain("Psychology Club");
  });

  it("every match includes an explanation citing a concrete matched characteristic (FR-9)", () => {
    const result = findCollaborators(aiHackathonInput);
    expect(result.matches.length).toBeGreaterThan(0);
    for (const match of result.matches) {
      expect(match.matchedTags.length).toBeGreaterThan(0);
      expect(match.explanation).toContain(match.organization.name);
    }
  });

  it("grounds the explanation in the organization's actual mission, not just a tag list", () => {
    const result = findCollaborators(aiHackathonInput);
    const unitedAi = result.matches.find(
      (m) => m.organization.name === "United AI"
    );
    expect(unitedAi).toBeDefined();
    expect(unitedAi!.explanation).toContain(unitedAi!.organization.mission);
  });

  it("does not cite generic audience overlap as the reason for a match", () => {
    const result = findCollaborators(communityServiceCulturalFundraiserInput);
    for (const match of result.matches) {
      expect(match.explanation).not.toContain("all students");
    }
  });

  it("never implies a recommended organization has agreed to collaborate (FR-10)", () => {
    const result = findCollaborators(aiHackathonInput);
    for (const match of result.matches) {
      expect(match.explanation.toLowerCase()).not.toMatch(
        /has agreed|will collaborate|confirmed/
      );
    }
  });

  it("returns a clear no-match message instead of fabricating a result for a genuinely unrelated idea (FR-22)", () => {
    const result = findCollaborators(noMatchInput);
    expect(result.matches).toEqual([]);
    expect(result.noMatchMessage).toBe(
      "No strong collaborator match was found in the available data for this event idea."
    );
  });
});

describe("findSimilarEvents (US-03): real, sourced events", () => {
  it("a psychology-focused idea surfaces the real Psychology Club events", () => {
    const result = findSimilarEvents(psychStudySupportInput);
    const names = result.matches.map((m) => m.event.name);
    expect(names).toContain("Psychology Club Study Session Event");
  });

  it("includes the hosting organization and an explanation (FR-13)", () => {
    const result = findSimilarEvents(psychStudySupportInput);
    const studySession = result.matches.find(
      (m) => m.event.name === "Psychology Club Study Session Event"
    );
    expect(studySession?.hostOrganization?.name).toBe("Psychology Club");
    expect(studySession?.explanation).toContain(
      "Psychology Club Study Session Event"
    );
  });

  it("grounds the explanation in the event's actual description, not just a tag list", () => {
    const result = findSimilarEvents(psychStudySupportInput);
    const studySession = result.matches.find(
      (m) => m.event.name === "Psychology Club Study Session Event"
    );
    expect(studySession).toBeDefined();
    expect(studySession!.explanation).toContain(studySession!.event.description);
  });

  it("does not match on date alone (FR-12)", () => {
    // The IFC Spring Meet and Greet shares no topic/audience overlap with
    // a psychology study-support idea, regardless of its date.
    const result = findSimilarEvents(psychStudySupportInput);
    const names = result.matches.map((m) => m.event.name);
    expect(names).not.toContain("IFC Spring Meet and Greet");
  });

  it("the SGA Wellness Drop-In no longer matches purely on the single generic tag 'wellness'", () => {
    // Under the old matcher, any event/org sharing just "wellness" with
    // the query counted as a full match. Weighted scoring (two of the
    // four events share "wellness") puts it below the threshold alone.
    const result = findSimilarEvents(psychStudySupportInput);
    const names = result.matches.map((m) => m.event.name);
    expect(names).not.toContain("SGA Wellness Drop-In");
  });

  it("returns a clear no-match message instead of fabricating a result (FR-23)", () => {
    const result = findSimilarEvents(noMatchInput);
    expect(result.matches).toEqual([]);
    expect(result.noMatchMessage).toBe(
      "No sufficiently similar events were found in the available data."
    );
  });
});

describe("findSimilarEvents (Stage 3): dynamic status and timeframe handling against real dataset", () => {
  // Fixed `now` so these never depend on the actual day the suite runs —
  // see lib/__tests__/date-utils.test.ts for the timezone-handling tests
  // this relies on.
  const now = new Date("2026-12-10T12:00:00-05:00");

  it("computes past/upcoming status dynamically from each event's real date, not a stored or hardcoded label", () => {
    const result = findSimilarEvents(psychStudySupportInput, { now });
    const winterHolidays = result.matches.find(
      (m) => m.event.name === "Psychology Club Winter Holidays Event"
    );
    const studySession = result.matches.find(
      (m) => m.event.name === "Psychology Club Study Session Event"
    );
    expect(winterHolidays?.status).toBe("past"); // 2026-12-01, before `now`
    expect(studySession?.status).toBe("past"); // 2026-12-08, before `now`
  });

  it("flags an exact same-day match only when the user's timeframe parses to that exact date", () => {
    const result = findSimilarEvents(
      { ...greekRecruitmentInput, timeframe: "January 20, 2027" },
      { now }
    );
    const ifcEvent = result.matches.find(
      (m) => m.event.name === "IFC Spring Meet and Greet"
    );
    expect(ifcEvent).toBeDefined();
    expect(ifcEvent!.status).toBe("upcoming");
    expect(ifcEvent!.isSameDayAsReferenceDate).toBe(true);
  });

  it("does not flag a same-day match for a timeframe on a different date", () => {
    const result = findSimilarEvents(
      { ...greekRecruitmentInput, timeframe: "January 21, 2027" },
      { now }
    );
    const ifcEvent = result.matches.find(
      (m) => m.event.name === "IFC Spring Meet and Greet"
    );
    expect(ifcEvent!.isSameDayAsReferenceDate).toBe(false);
  });

  it("gives no timeframe notice and no same-day claim when no timeframe was entered at all", () => {
    const result = findSimilarEvents(psychStudySupportInput, { now });
    expect(result.timeframeNotice).toBeUndefined();
    for (const match of result.matches) {
      expect(match.isSameDayAsReferenceDate).toBe(false);
    }
  });

  it("tells the student plainly when their timeframe was too vague to use as an exact date", () => {
    const result = findSimilarEvents(
      { ...psychStudySupportInput, timeframe: "sometime next semester" },
      { now }
    );
    expect(result.timeframeNotice).toContain("wasn't recognized as an exact date");
    expect(result.timeframeNotice).toContain("today's date was used instead");
  });

  it("tells the student plainly when their timeframe looked like a date but wasn't a valid one", () => {
    const result = findSimilarEvents(
      { ...psychStudySupportInput, timeframe: "February 30, 2026" },
      { now }
    );
    expect(result.timeframeNotice).toContain("doesn't appear to be a valid calendar date");
  });

  it("never claims an event conflict — only ever states a positive same-day/academic-year relationship", () => {
    const result = findSimilarEvents(
      { ...greekRecruitmentInput, timeframe: "January 20, 2027" },
      { now }
    );
    for (const match of result.matches) {
      expect(match.explanation.toLowerCase()).not.toContain("conflict");
    }
    expect(result.timeframeNotice ?? "").not.toContain("conflict");
  });

  it("surfaces organizer-confirmation status accurately instead of presenting an inference as a confirmed fact", () => {
    const result = findSimilarEvents(psychStudySupportInput, { now });
    const winterHolidays = result.matches.find(
      (m) => m.event.name === "Psychology Club Winter Holidays Event"
    );
    const studySession = result.matches.find(
      (m) => m.event.name === "Psychology Club Study Session Event"
    );
    expect(winterHolidays?.event.organizerConfirmed).toBe(true);
    // The one event whose organizer is inferred from its own title, not
    // independently confirmed by the source — see events.ts.
    expect(studySession?.event.organizerConfirmed).toBe(false);
  });
});

describe("tag weighting is recomputed from the dataset, not hardcoded (dataset growth)", () => {
  // These exercise `buildTagDocumentFrequency`/`tagWeight` directly against
  // small synthetic datasets, instead of the real one, specifically to
  // show adding organizations is a predictable, explainable shift in
  // weight — not a source of unpredictable recommendation behavior.
  type Taggable = { topicTags: string[]; audienceTags: string[] };

  it("a tag unique to one organization has full weight (1)", () => {
    const orgs: Taggable[] = [
      { topicTags: ["beekeeping"], audienceTags: [] },
      { topicTags: ["robotics"], audienceTags: [] },
    ];
    const df = buildTagDocumentFrequency(orgs, "topicTags");
    expect(tagWeight("beekeeping", df)).toBe(1);
  });

  it("adding an organization that shares an existing tag predictably lowers that tag's weight for everyone", () => {
    const before: Taggable[] = [
      { topicTags: ["beekeeping"], audienceTags: [] },
      { topicTags: ["robotics"], audienceTags: [] },
    ];
    const beforeDf = buildTagDocumentFrequency(before, "topicTags");
    expect(tagWeight("beekeeping", beforeDf)).toBe(1);

    // A third organization joins the dataset and also happens to be
    // about beekeeping.
    const after: Taggable[] = [
      ...before,
      { topicTags: ["beekeeping"], audienceTags: [] },
    ];
    const afterDf = buildTagDocumentFrequency(after, "topicTags");
    expect(tagWeight("beekeeping", afterDf)).toBeCloseTo(0.5);
    // Tags nobody else shares are entirely unaffected by unrelated growth.
    expect(tagWeight("robotics", afterDf)).toBe(1);
  });

  it("a tag shared by most organizations contributes little evidence even as the dataset grows", () => {
    const orgs: Taggable[] = Array.from({ length: 10 }, () => ({
      topicTags: ["community"],
      audienceTags: [],
    }));
    orgs.push({ topicTags: ["beekeeping"], audienceTags: [] });
    const df = buildTagDocumentFrequency(orgs, "topicTags");
    expect(tagWeight("community", df)).toBeCloseTo(1 / 10);
    expect(tagWeight("beekeeping", df)).toBe(1);
  });
});

describe("dedupeSynonymTagsForDisplay: collapses synonym-equivalent tags for explanations only", () => {
  it("collapses a synonym pair to its first-occurring member", () => {
    expect(
      dedupeSynonymTagsForDisplay(["artificial intelligence", "ai", "technology"])
    ).toEqual(["artificial intelligence", "technology"]);
  });

  it("keeps a single synonym-group match unchanged (no relabeling)", () => {
    expect(dedupeSynonymTagsForDisplay(["ai", "technology"])).toEqual([
      "ai",
      "technology",
    ]);
  });

  it("leaves tags with no synonym group completely unaffected", () => {
    expect(dedupeSynonymTagsForDisplay(["wellness", "psychology"])).toEqual([
      "wellness",
      "psychology",
    ]);
  });

  it("is case-insensitive when detecting a synonym-group collision", () => {
    expect(dedupeSynonymTagsForDisplay(["AI", "Artificial Intelligence"])).toEqual([
      "AI",
    ]);
  });
});
