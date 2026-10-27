import Link from "next/link";
import { getEventPlan } from "@/lib/event-plan-store";
import { EventPlanForm } from "../../EventPlanForm";

export async function EditEventPlan({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const plan = getEventPlan(id);

  if (!plan) {
    return (
      <section className="intake">
        <div className="empty-panel">
          <h3>This event plan no longer exists</h3>
          <p>
            It may have already been deleted.{" "}
            <Link href="/event-plans">Back to event plans</Link>
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="intake">
      <p className="intro-line">D08 CRUD demo</p>
      <h1>Edit event plan</h1>
      <EventPlanForm
        mode="edit"
        planId={plan.id}
        initialValues={{
          organizationName: plan.organizationName,
          eventDescription: plan.eventDescription,
          goal: plan.goal,
          audience: plan.audience,
          timeframe: plan.timeframe ?? "",
        }}
      />
    </section>
  );
}
