import { NextRequest } from "next/server";
import { getEventPlan } from "@/lib/event-plan-store";
import { POST } from "../../route";
import { DELETE, PUT } from "../route";

const validInput = {
  organizationName: "EcoReps",
  eventDescription: "A clothing swap",
  goal: "Build community",
  audience: "Students",
};

function ctx(id: string) {
  return { params: Promise.resolve({ id }) };
}

function request(method: string, body?: unknown) {
  return new NextRequest("http://localhost/api/event-plans/placeholder", {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function createPlan(overrides: Partial<typeof validInput> = {}) {
  const response = await POST(request("POST", { ...validInput, ...overrides }));
  const body = await response.json();
  return body.plan as { id: string; eventDescription: string };
}

beforeEach(() => {
  // See the identical comment in app/api/event-plans/__tests__/route.test.ts:
  // truncate in place, don't reassign, or the store's aliased `plans`
  // const stays pointed at the old (stale) array.
  const store = (globalThis as { __cuseCollabEventPlans?: unknown[] })
    .__cuseCollabEventPlans;
  if (store) {
    store.length = 0;
  }
});

// GET /api/event-plans/[id] calls connection() too, so it hits the same
// "called outside a request scope" wall under Jest as the collection GET
// does (see the sibling test file). getEventPlan() — the function it calls
// internally — is covered directly in lib/__tests__/event-plan-store.test.ts,
// and the real HTTP behavior is covered by
// scripts/d11-event-plan-regression-check.mjs.
it.todo(
  "GET /api/event-plans/[id]: not testable under Jest — connection() requires a real request scope; see scripts/d11-event-plan-regression-check.mjs"
);

describe("PUT /api/event-plans/[id]", () => {
  it("updates an existing plan and keeps id stable", async () => {
    const plan = await createPlan();
    const response = await PUT(
      request("PUT", { ...validInput, eventDescription: "Updated" }),
      ctx(plan.id)
    );
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.plan.id).toBe(plan.id);
    expect(body.plan.eventDescription).toBe("Updated");
  });

  it("rejects an update that blanks a required field, leaving the stored plan unchanged", async () => {
    const plan = await createPlan();
    const response = await PUT(
      request("PUT", { ...validInput, eventDescription: "" }),
      ctx(plan.id)
    );
    expect(response.status).toBe(400);
    expect(getEventPlan(plan.id)?.eventDescription).toBe(
      validInput.eventDescription
    );
  });

  it("rejects an organization not in the fixture list on edit, same rule as create", async () => {
    const plan = await createPlan();
    const response = await PUT(
      request("PUT", { ...validInput, organizationName: "Not A Real Org" }),
      ctx(plan.id)
    );
    const body = await response.json();
    expect(response.status).toBe(400);
    expect(body.fieldErrors.organizationName).toBe(
      "Choose an organization from the list."
    );
  });

  it("returns 404 when updating a plan that doesn't exist", async () => {
    const response = await PUT(request("PUT", validInput), ctx("does-not-exist"));
    expect(response.status).toBe(404);
  });

  it("rejects malformed JSON", async () => {
    const plan = await createPlan();
    const malformed = new NextRequest(
      "http://localhost/api/event-plans/placeholder",
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: "{not json",
      }
    );
    const response = await PUT(malformed, ctx(plan.id));
    expect(response.status).toBe(400);
  });
});

describe("DELETE /api/event-plans/[id]", () => {
  it("deletes an existing plan", async () => {
    const plan = await createPlan();
    const response = await DELETE(request("DELETE"), ctx(plan.id));
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.ok).toBe(true);
    expect(getEventPlan(plan.id)).toBeUndefined();
  });

  it("returns 404 on a second delete of the same id, not a crash", async () => {
    const plan = await createPlan();
    await DELETE(request("DELETE"), ctx(plan.id));
    const second = await DELETE(request("DELETE"), ctx(plan.id));
    expect(second.status).toBe(404);
  });

  it("returns 404 deleting a made-up id", async () => {
    const response = await DELETE(request("DELETE"), ctx("does-not-exist"));
    expect(response.status).toBe(404);
  });
});
