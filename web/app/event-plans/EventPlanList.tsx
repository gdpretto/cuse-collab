import { connection } from "next/server";
import Link from "next/link";
import { listEventPlans } from "@/lib/event-plan-store";
import { DeleteEventPlanButton } from "./DeleteEventPlanButton";

export async function EventPlanList() {
  // Forces per-request execution instead of letting Cache Components treat
  // this in-memory read as static data captured once at prerender time.
  await connection();
  const plans = listEventPlans();

  if (plans.length === 0) {
    return (
      <div className="empty-panel">
        <h3>No event plans yet</h3>
        <p>Create one to get started.</p>
      </div>
    );
  }

  return (
    <div className="card-grid">
      {plans.map((plan) => (
        <article className="card" key={plan.id}>
          <h3>{plan.organizationName}</h3>
          <p className="why">{plan.eventDescription}</p>
          <div className="org-meta">
            <p>
              <span>Goal</span>
              <span>{plan.goal}</span>
            </p>
            <p>
              <span>Audience</span>
              <span>{plan.audience}</span>
            </p>
            {plan.timeframe && (
              <p>
                <span>Timeframe</span>
                <span>{plan.timeframe}</span>
              </p>
            )}
          </div>
          <div className="actions">
            <Link className="btn-ghost" href={`/event-plans/${plan.id}/edit`}>
              Edit
            </Link>
            <DeleteEventPlanButton planId={plan.id} />
          </div>
        </article>
      ))}
    </div>
  );
}
