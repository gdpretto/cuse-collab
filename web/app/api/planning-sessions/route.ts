import { NextRequest, NextResponse } from "next/server";
import {
  PlanningSessionInput,
  findCollaborators,
  findProgrammingGaps,
  findSimilarEvents,
  validatePlanningSession,
} from "@/lib/recommendation-engine";

// No persistence: every request is evaluated fresh from the static sample
// dataset and nothing is stored, matching "no persistence of search/
// planning history between sessions" (docs/02-prd.md §5). There is no GET
// handler because there is nothing to list — each planning session exists
// only for the duration of this one request/response.
export async function POST(request: NextRequest) {
  let body: Partial<PlanningSessionInput>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  const fieldErrors = validatePlanningSession(body);
  if (Object.keys(fieldErrors).length > 0) {
    return NextResponse.json({ fieldErrors }, { status: 400 });
  }

  const input: PlanningSessionInput = {
    // Defaults to [] rather than a non-null assertion: FR-1b means a
    // request can now validly omit this entirely in favor of
    // unlistedOrganizationName below.
    planningOrganizationIds: body.planningOrganizationIds ?? [],
    unlistedOrganizationName: body.unlistedOrganizationName?.trim() || undefined,
    eventDescription: body.eventDescription!.trim(),
    goal: body.goal!.trim(),
    audience: body.audience!.trim(),
    timeframe: body.timeframe?.trim() || undefined,
  };

  const collaborators = findCollaborators(input);
  const similarEvents = findSimilarEvents(input);
  // Dataset-wide snapshot, not scoped to this session's input — see
  // findProgrammingGaps' doc comment in recommendation-engine.ts.
  const programmingGap = findProgrammingGaps();

  return NextResponse.json({ collaborators, similarEvents, programmingGap });
}
