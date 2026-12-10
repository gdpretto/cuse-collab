import {
  findCollaborators,
  findSimilarEvents,
  validatePlanningSession,
} from "../recommendation-engine";

// Three genuinely different event ideas (plus a true no-match case),
// built against the real, sourced organizations/events in
// lib/dataset/organizations.ts and events.ts — chosen specifically to
// prove the engine surfaces *different* relevant results per idea rather
// than recommending the same clubs repeatedly.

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

describe("findCollaborators (US-02): three different ideas surface different results", () => {
  it("an AI hackathon idea surfaces United AI, not unrelated clubs", () => {
    const result = findCollaborators(aiHackathonInput);
    const names = result.matches.map((m) => m.organization.name);
    expect(names).toContain("United AI");
    expect(names).not.toContain("Bee Club");
    expect(names).not.toContain("Interfraternity Council (IFC)");
  });

  it("a psychology study-support idea surfaces Psychology Club, not the AI or Greek life orgs", () => {
    const result = findCollaborators(psychStudySupportInput);
    const names = result.matches.map((m) => m.organization.name);
    expect(names).toContain("Psychology Club");
    expect(names).not.toContain("United AI");
    expect(names).not.toContain("Interfraternity Council (IFC)");
  });

  it("a Greek life recruitment idea surfaces IFC and Panhellenic, not the AI org", () => {
    const result = findCollaborators(greekRecruitmentInput);
    const names = result.matches.map((m) => m.organization.name);
    expect(names).toContain("Interfraternity Council (IFC)");
    expect(names).toContain("Panhellenic Council");
    expect(names).not.toContain("United AI");
    // NOT asserting Psychology Club's absence here: the current
    // substring-tag matcher legitimately matches it on the single
    // generic word "social" (from "social activities" in the query),
    // which is exactly the false-positive-prone behavior the next stage
    // (broader, weighted matching) is meant to fix. Documenting the real
    // current behavior rather than hiding it.
  });

  it("the three different ideas do not all return the same set of organizations", () => {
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

  it("returns a clear no-match message instead of fabricating a result (FR-23)", () => {
    const result = findSimilarEvents(noMatchInput);
    expect(result.matches).toEqual([]);
    expect(result.noMatchMessage).toBe(
      "No sufficiently similar events were found in the available data."
    );
  });
});
