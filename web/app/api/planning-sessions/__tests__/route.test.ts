import { NextRequest } from "next/server";
import { POST } from "../route";

const validInput = {
  planningOrganizationIds: ["fashion-retail-studies"],
  eventDescription:
    "A clothing swap and upcycling workshop where students trade clothes and learn basic mending.",
  goal: "Get students thinking about sustainable fashion and reuse instead of fast fashion.",
  audience: "Students interested in fashion or sustainability.",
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
    expect(body.similarEvents.matches.length).toBeGreaterThan(0);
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
        unlistedOrganizationName: "EcoReps",
        eventDescription:
          "A clothing swap and upcycling workshop where students trade clothes and learn basic mending.",
        goal: "Get students thinking about sustainable fashion and reuse instead of fast fashion.",
        audience: "Students interested in fashion or sustainability.",
      })
    );
    const body = await response.json();
    expect(response.status).toBe(200);
    const names = body.collaborators.matches.map(
      (m: { organization: { name: string } }) => m.organization.name
    );
    expect(names).not.toContain("EcoReps");
    expect(names).toContain("Campus Thrift Exchange");
  });

  it("returns explicit no-match messages instead of fabricating results (FR-22/FR-23)", async () => {
    const response = await POST(
      postRequest({
        planningOrganizationIds: ["fashion-retail-studies"],
        eventDescription: "A robotics and competitive programming hackathon.",
        goal: "Build autonomous robots.",
        audience: "Computer science and engineering students.",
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
