import { connection } from "next/server";
import { NextRequest, NextResponse } from "next/server";
import {
  EventPlanValidationError,
  createEventPlan,
  listEventPlans,
} from "@/lib/event-plan-store";
import { EventPlanInput } from "@/lib/event-plan";

export async function GET() {
  // Forces per-request execution instead of letting Cache Components treat
  // this in-memory read as static data captured once at prerender time.
  await connection();
  return NextResponse.json({ plans: listEventPlans() });
}

export async function POST(request: NextRequest) {
  let body: Partial<EventPlanInput>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  try {
    const plan = createEventPlan(body);
    return NextResponse.json({ plan }, { status: 201 });
  } catch (error) {
    if (error instanceof EventPlanValidationError) {
      return NextResponse.json(
        { fieldErrors: error.fieldErrors },
        { status: 400 }
      );
    }
    throw error;
  }
}
