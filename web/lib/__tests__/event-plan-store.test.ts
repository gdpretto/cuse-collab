import {
  EventPlanValidationError,
  createEventPlan,
  deleteEventPlan,
  getEventPlan,
  listEventPlans,
  updateEventPlan,
} from "../event-plan-store";

// These map to backlog US-01 ("Describe an Event Idea") for the Create
// behavior; Read/Update/Delete go beyond US-01 and test the D08 CRUD
// feature's own behavior instead (see the D11 writeup for why).
const validInput = {
  organizationName: "EcoReps",
  eventDescription: "A clothing swap",
  goal: "Build community",
  audience: "Students",
};

beforeEach(() => {
  // Reassigning globalThis.__cuseCollabEventPlans here would NOT reset
  // anything: event-plan-store.ts's `const plans = (globalThis... ??= [])`
  // already bound that const to the original array object at import time,
  // so pointing the global property at a new array leaves `plans` aliasing
  // the old one. Truncating the existing array in place keeps the alias
  // intact while still clearing it between tests.
  const store = (globalThis as { __cuseCollabEventPlans?: unknown[] })
    .__cuseCollabEventPlans;
  if (store) {
    store.length = 0;
  }
});

describe("createEventPlan (US-01: describe an event idea)", () => {
  it("creates a plan with a generated id and createdAt", () => {
    const plan = createEventPlan(validInput);
    expect(plan.id).toEqual(expect.any(String));
    expect(plan.createdAt).toEqual(expect.any(String));
    expect(plan.organizationName).toBe(validInput.organizationName);
  });

  it("stores an optional timeframe when given", () => {
    const plan = createEventPlan({
      ...validInput,
      timeframe: "Early November",
    });
    expect(plan.timeframe).toBe("Early November");
  });

  it("omits timeframe when not given (US-01: timeframe is optional)", () => {
    const plan = createEventPlan(validInput);
    expect(plan.timeframe).toBeUndefined();
  });

  it("trims whitespace from text fields", () => {
    const plan = createEventPlan({
      ...validInput,
      eventDescription: "  padded  ",
    });
    expect(plan.eventDescription).toBe("padded");
  });

  it.each([
    ["organizationName", { ...validInput, organizationName: "" }],
    ["eventDescription", { ...validInput, eventDescription: "" }],
    ["goal", { ...validInput, goal: "" }],
    ["audience", { ...validInput, audience: "" }],
  ])(
    "throws naming %s when it is blank (US-01: identify exactly which fields are missing)",
    (field, input) => {
      try {
        createEventPlan(input);
        throw new Error("Expected createEventPlan to throw");
      } catch (error) {
        expect(error).toBeInstanceOf(EventPlanValidationError);
        expect(
          (error as EventPlanValidationError).fieldErrors
        ).toHaveProperty(field);
      }
    }
  );

  it("treats a whitespace-only field as blank, not as filled in", () => {
    expect(() =>
      createEventPlan({ ...validInput, eventDescription: "   " })
    ).toThrow(EventPlanValidationError);
  });

  it("rejects an organization not in the fixture list", () => {
    expect(() =>
      createEventPlan({ ...validInput, organizationName: "Not A Real Org" })
    ).toThrow(EventPlanValidationError);
  });
});

describe("listEventPlans", () => {
  it("returns an empty array when no plans exist", () => {
    expect(listEventPlans()).toEqual([]);
  });

  it("returns plans newest-first", () => {
    const first = createEventPlan(validInput);
    const second = createEventPlan({
      ...validInput,
      eventDescription: "Second plan",
    });
    const [a, b] = listEventPlans();
    expect([first.id, second.id]).toEqual(expect.arrayContaining([a.id, b.id]));
    expect(new Date(a.createdAt).getTime()).toBeGreaterThanOrEqual(
      new Date(b.createdAt).getTime()
    );
  });
});

describe("getEventPlan", () => {
  it("finds an existing plan by id", () => {
    const plan = createEventPlan(validInput);
    expect(getEventPlan(plan.id)).toEqual(plan);
  });

  it("returns undefined for a made-up id, instead of throwing", () => {
    expect(getEventPlan("does-not-exist")).toBeUndefined();
  });
});

describe("updateEventPlan", () => {
  it("updates fields and keeps id/createdAt stable", () => {
    const plan = createEventPlan(validInput);
    const updated = updateEventPlan(plan.id, {
      ...validInput,
      eventDescription: "Updated",
    });
    expect(updated?.id).toBe(plan.id);
    expect(updated?.createdAt).toBe(plan.createdAt);
    expect(updated?.eventDescription).toBe("Updated");
  });

  it("returns undefined for a nonexistent id instead of throwing", () => {
    expect(updateEventPlan("does-not-exist", validInput)).toBeUndefined();
  });

  it("throws on invalid data and leaves the stored plan unchanged", () => {
    const plan = createEventPlan(validInput);
    expect(() =>
      updateEventPlan(plan.id, { ...validInput, goal: "" })
    ).toThrow(EventPlanValidationError);
    expect(getEventPlan(plan.id)?.goal).toBe(validInput.goal);
  });

  it("rejects an organization not in the fixture list on edit too", () => {
    const plan = createEventPlan(validInput);
    expect(() =>
      updateEventPlan(plan.id, {
        ...validInput,
        organizationName: "Not A Real Org",
      })
    ).toThrow(EventPlanValidationError);
  });
});

describe("deleteEventPlan", () => {
  it("deletes an existing plan and returns true", () => {
    const plan = createEventPlan(validInput);
    expect(deleteEventPlan(plan.id)).toBe(true);
    expect(getEventPlan(plan.id)).toBeUndefined();
  });

  it("returns false on a second delete of the same id, instead of throwing", () => {
    const plan = createEventPlan(validInput);
    deleteEventPlan(plan.id);
    expect(deleteEventPlan(plan.id)).toBe(false);
  });

  it("returns false deleting a made-up id", () => {
    expect(deleteEventPlan("does-not-exist")).toBe(false);
  });
});
