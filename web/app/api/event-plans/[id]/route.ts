import { connection, NextRequest, NextResponse } from "next/server";
import {
  EventPlanValidationError,
  deleteEventPlan,
  getEventPlan,
  updateEventPlan,
} from "@/lib/event-plan-store";
import { EventPlanInput } from "@/lib/event-plan";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: RouteContext) {
  await connection();
  const { id } = await params;
  const plan = getEventPlan(id);
  if (!plan) {
    return NextResponse.json(
      { error: "This event plan no longer exists." },
      { status: 404 }
    );
  }
  return NextResponse.json({ plan });
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const { id } = await params;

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
    const plan = updateEventPlan(id, body);
    if (!plan) {
      return NextResponse.json(
        { error: "This event plan no longer exists." },
        { status: 404 }
      );
    }
    return NextResponse.json({ plan });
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

export async function DELETE(
  _request: NextRequest,
  { params }: RouteContext
) {
  const { id } = await params;
  const deleted = deleteEventPlan(id);
  if (!deleted) {
    return NextResponse.json(
      { error: "This event plan no longer exists." },
      { status: 404 }
    );
  }
  return NextResponse.json({ ok: true });
}
