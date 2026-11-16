import { NextRequest } from "next/server";
import { listEventPlans } from "@/lib/event-plan-store";
import { POST } from "../route";

const validInput = {
  organizationName: "EcoReps",
  eventDescription: "A clothing swap",
  goal: "Build community",
  audience: "Students",
};

function postRequest(body: unknown) {
  return new NextRequest("http://localhost/api/event-plans", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function malformedPostRequest() {
  return new NextRequest("http://localhost/api/event-plans", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{not json",
  });
}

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

// GET's own route handler calls connection() (next/server), which throws
// "called outside a request scope" the moment Jest invokes it directly —
// confirmed by actually running this suite, not assumed in advance. Jest
// runs entirely in one Node process with no real Next.js request context,
// so GET /api/event-plans can't be exercised here at all. Its behavior is
// covered two other ways instead: listEventPlans() (the function GET calls
// internally) is tested directly in lib/__tests__/event-plan-store.test.ts,
// and the real HTTP response is covered end-to-end by
// scripts/d11-event-plan-regression-check.mjs against a running server.
it.todo(
  "GET /api/event-plans: not testable under Jest — connection() requires a real request scope; see scripts/d11-event-plan-regression-check.mjs"
);

describe("POST /api/event-plans", () => {
  it("creates a plan with all required fields (US-01 acceptance criteria)", async () => {
    const response = await POST(postRequest(validInput));
    const body = await response.json();
    expect(response.status).toBe(201);
    expect(body.plan).toMatchObject(validInput);
    expect(body.plan.id).toEqual(expect.any(String));
    expect(body.plan.createdAt).toEqual(expect.any(String));
  });

  it("creates a plan without the optional timeframe (US-01: timeframe is optional)", async () => {
    const response = await POST(postRequest(validInput));
    const body = await response.json();
    expect(response.status).toBe(201);
    expect(body.plan.timeframe).toBeUndefined();
  });

  it("rejects a request missing required fields and names each one", async () => {
    const response = await POST(
      postRequest({
        organizationName: "EcoReps",
        eventDescription: "",
        goal: "",
        audience: "",
      })
    );
    const body = await response.json();
    expect(response.status).toBe(400);
    expect(body.fieldErrors).toEqual({
      eventDescription: "Describe the event.",
      goal: "Enter a goal for the event.",
      audience: "Enter the intended audience.",
    });
  });

  it("rejects an organization not in the fixture list", async () => {
    const response = await POST(
      postRequest({ ...validInput, organizationName: "Not A Real Org" })
    );
    const body = await response.json();
    expect(response.status).toBe(400);
    expect(body.fieldErrors.organizationName).toBe(
      "Choose an organization from the list."
    );
  });

  it("rejects malformed JSON without creating a plan", async () => {
    const response = await POST(malformedPostRequest());
    const body = await response.json();
    expect(response.status).toBe(400);
    expect(body.error).toBe("Request body must be valid JSON.");
    expect(listEventPlans()).toHaveLength(0);
  });

  it("succeeds with no credentials sent at all (US-01: submit without an account)", async () => {
    // No Authorization header, no cookie, nothing identifying the caller.
    const response = await POST(postRequest(validInput));
    expect(response.status).toBe(201);
  });
});
