import { NextRequest } from "next/server";
import { POST } from "../route";

const validInput = {
  planningOrganizationIds: ["orangeseeds"],
  eventDescription:
    "A hackathon exploring how artificial intelligence tools can help students across majors, with mentorship from industry professionals.",
  goal: "Build AI literacy and give students hands-on experience with AI tools.",
  audience: "Students interested in technology and innovation.",
};

function postRequest(body: unknown) {
  return new NextRequest("http://localhost/api/planning-sessions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/planning-sessions", () => {
  it("returns collaborators and similar events for a valid session (US-01/US-02/US-03)", async () => {
    const response = await POST(postRequest(validInput));
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.collaborators.matches.length).toBeGreaterThan(0);
    const names = body.collaborators.matches.map(
      (m: { organization: { name: string } }) => m.organization.name
    );
    expect(names).toContain("United AI");
  });

  it("includes a dataset-wide programming-gap snapshot alongside collaborators/events (US-04)", async () => {
    const response = await POST(postRequest(validInput));
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.programmingGap).toBeDefined();
    expect([
      "insufficient-data",
      "no-clear-difference",
      "observation",
    ]).toContain(body.programmingGap.status);
    expect(typeof body.programmingGap.totalEventsAnalyzed).toBe("number");
  });

  it("submits without any credentials (US-01: submit without an account)", async () => {
    const response = await POST(postRequest(validInput));
    expect(response.status).toBe(200);
  });

  it("rejects a request missing required fields and names each one (FR-4)", async () => {
    const response = await POST(
      postRequest({
        planningOrganizationIds: [],
        eventDescription: "",
        goal: "",
        audience: "",
      })
    );
    const body = await response.json();
    expect(response.status).toBe(400);
    expect(body.fieldErrors).toEqual({
      planningOrganizationIds: "Select at least one planning organization.",
      eventDescription: "Describe the event.",
      goal: "Enter a goal for the event.",
      audience: "Enter the intended audience.",
    });
  });

  it("rejects malformed JSON", async () => {
    const malformed = new NextRequest(
      "http://localhost/api/planning-sessions",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{not json",
      }
    );
    const response = await POST(malformed);
    const body = await response.json();
    expect(response.status).toBe(400);
    expect(body.error).toBe("Request body must be valid JSON.");
  });

  it("returns recommendations using only an unlisted organization name, excluding its dataset namesake (FR-1b/FR-1c)", async () => {
    const response = await POST(
      postRequest({
        planningOrganizationIds: [],
        unlistedOrganizationName: "United AI",
        eventDescription:
          "A hackathon exploring how artificial intelligence tools can help students across majors, with mentorship from industry professionals.",
        goal: "Build AI literacy and give students hands-on experience with AI tools.",
        audience: "Students interested in technology and innovation.",
      })
    );
    const body = await response.json();
    expect(response.status).toBe(200);
    const names = body.collaborators.matches.map(
      (m: { organization: { name: string } }) => m.organization.name
    );
    expect(names).not.toContain("United AI");
  });

  it("returns explicit no-match messages instead of fabricating results (FR-22/FR-23)", async () => {
    const response = await POST(
      postRequest({
        planningOrganizationIds: ["orangeseeds"],
        eventDescription:
          "An actuarial science certification prep workshop for finance majors.",
        goal: "Help finance majors prepare for actuarial exams.",
        audience: "Finance and actuarial science majors.",
      })
    );
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.collaborators.matches).toEqual([]);
    expect(body.collaborators.noMatchMessage).toBeTruthy();
    expect(body.similarEvents.matches).toEqual([]);
    expect(body.similarEvents.noMatchMessage).toBeTruthy();
  });
});
