import {
  findCollaborators,
  findSimilarEvents,
  validatePlanningSession,
} from "../recommendation-engine";

const clothingSwapInput = {
  planningOrganizationIds: ["fashion-retail-studies"],
  eventDescription:
    "A clothing swap and upcycling workshop where students trade clothes and learn basic mending.",
  goal: "Get students thinking about sustainable fashion and reuse instead of fast fashion.",
  audience: "Students interested in fashion or sustainability.",
};

const noMatchInput = {
  planningOrganizationIds: ["fashion-retail-studies"],
  eventDescription: "A robotics and competitive programming hackathon.",
  goal: "Build autonomous robots.",
  audience: "Computer science and engineering students.",
};

describe("validatePlanningSession (US-01 acceptance criteria)", () => {
  it("passes with all required fields present", () => {
    expect(validatePlanningSession(clothingSwapInput)).toEqual({});
  });

  it("requires at least one planning organization", () => {
    const errors = validatePlanningSession({
      ...clothingSwapInput,
      planningOrganizationIds: [],
    });
    expect(errors.planningOrganizationIds).toBe(
      "Select at least one planning organization."
    );
  });

  it.each([
    ["eventDescription", { ...clothingSwapInput, eventDescription: "" }],
    ["goal", { ...clothingSwapInput, goal: "" }],
    ["audience", { ...clothingSwapInput, audience: "" }],
  ])(
    "names %s when it is blank (FR-4: identify exactly which fields are missing)",
    (field, input) => {
      const errors = validatePlanningSession(input);
      expect(errors).toHaveProperty(field);
    }
  );

  it("treats a whitespace-only field as missing (FR-4a)", () => {
    const errors = validatePlanningSession({
      ...clothingSwapInput,
      eventDescription: "   ",
    });
    expect(errors.eventDescription).toBeDefined();
  });

  it("accepts multiple planning organizations (US-01: one or more)", () => {
    const errors = validatePlanningSession({
      ...clothingSwapInput,
      planningOrganizationIds: ["fashion-retail-studies", "eco-reps"],
    });
    expect(errors).toEqual({});
  });

  it("accepts an unlisted organization name with no listed organizations at all (FR-1b)", () => {
    const errors = validatePlanningSession({
      ...clothingSwapInput,
      planningOrganizationIds: [],
      unlistedOrganizationName: "Totally Unlisted Club",
    });
    expect(errors).toEqual({});
  });

  it("still requires something when neither a listed org nor an unlisted name is given (FR-1 unchanged)", () => {
    const errors = validatePlanningSession({
      ...clothingSwapInput,
      planningOrganizationIds: [],
      unlistedOrganizationName: "   ",
    });
    expect(errors.planningOrganizationIds).toBe(
      "Select at least one planning organization."
    );
  });
});

describe("findCollaborators (US-02)", () => {
  it("finds organizations with a concrete topic overlap", () => {
    const result = findCollaborators(clothingSwapInput);
    const names = result.matches.map((m) => m.organization.name);
    expect(names).toContain("EcoReps");
    expect(names).toContain("Campus Thrift Exchange");
    expect(names).toContain("Sustainability Office");
  });

  it("excludes the planning organization(s) from its own recommendations (FR-7)", () => {
    const result = findCollaborators({
      ...clothingSwapInput,
      planningOrganizationIds: ["eco-reps"],
    });
    const names = result.matches.map((m) => m.organization.name);
    expect(names).not.toContain("EcoReps");
  });

  it("excludes a dataset organization whose name matches a typed unlisted organization name, case-insensitively (FR-1c)", () => {
    const result = findCollaborators({
      ...clothingSwapInput,
      planningOrganizationIds: [],
      unlistedOrganizationName: "ecoreps", // different case than the real "EcoReps"
    });
    const names = result.matches.map((m) => m.organization.name);
    expect(names).not.toContain("EcoReps");
    // Sanity check the match still happened on everything else, proving
    // this isn't just an empty/no-match result.
    expect(names).toContain("Campus Thrift Exchange");
  });

  it("every match includes an explanation citing a concrete matched characteristic (FR-9)", () => {
    const result = findCollaborators(clothingSwapInput);
    expect(result.matches.length).toBeGreaterThan(0);
    for (const match of result.matches) {
      expect(match.matchedTags.length).toBeGreaterThan(0);
      expect(match.explanation).toContain(match.organization.name);
    }
  });

  it("never implies a recommended organization has agreed to collaborate (FR-10)", () => {
    const result = findCollaborators(clothingSwapInput);
    for (const match of result.matches) {
      expect(match.explanation.toLowerCase()).not.toMatch(
        /has agreed|will collaborate|confirmed/
      );
    }
  });

  it("grounds the explanation in the organization's actual mission, not just a tag list", () => {
    const result = findCollaborators(clothingSwapInput);
    const ecoReps = result.matches.find(
      (m) => m.organization.name === "EcoReps"
    );
    expect(ecoReps).toBeDefined();
    expect(ecoReps!.explanation).toContain(ecoReps!.organization.mission);
  });

  it("returns a clear no-match message instead of fabricating a result (FR-22)", () => {
    const result = findCollaborators(noMatchInput);
    expect(result.matches).toEqual([]);
    expect(result.noMatchMessage).toBe(
      "No strong collaborator match was found in the available data for this event idea."
    );
  });
});

describe("findSimilarEvents (US-03)", () => {
  it("finds events with a concrete topic overlap", () => {
    const result = findSimilarEvents(clothingSwapInput);
    const names = result.matches.map((m) => m.event.name);
    expect(names).toContain("Campus Closet Swap");
  });

  it("includes the hosting organization and an explanation (FR-13)", () => {
    const result = findSimilarEvents(clothingSwapInput);
    const closetSwap = result.matches.find(
      (m) => m.event.name === "Campus Closet Swap"
    );
    expect(closetSwap?.hostOrganization?.name).toBe(
      "Residence Hall Association"
    );
    expect(closetSwap?.explanation).toContain("Campus Closet Swap");
  });

  it("grounds the explanation in the event's actual description, not just a tag list", () => {
    const result = findSimilarEvents(clothingSwapInput);
    const closetSwap = result.matches.find(
      (m) => m.event.name === "Campus Closet Swap"
    );
    expect(closetSwap).toBeDefined();
    expect(closetSwap!.explanation).toContain(closetSwap!.event.description);
  });

  it("does not match on date alone (FR-12)", () => {
    // "Tabletop Tournament" shares no topic/audience overlap with a
    // clothing-swap idea, regardless of what date it falls on.
    const result = findSimilarEvents(clothingSwapInput);
    const names = result.matches.map((m) => m.event.name);
    expect(names).not.toContain("Tabletop Tournament");
  });

  it("returns a clear no-match message instead of fabricating a result (FR-23)", () => {
    const result = findSimilarEvents(noMatchInput);
    expect(result.matches).toEqual([]);
    expect(result.noMatchMessage).toBe(
      "No sufficiently similar events were found in the available data."
    );
  });
});
