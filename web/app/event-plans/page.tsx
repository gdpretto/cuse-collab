import { Suspense } from "react";
import Link from "next/link";
import { EventPlanList } from "./EventPlanList";

export default function EventPlansPage() {
  return (
    <main>
      <section className="intake">
        <p className="intro-line">D08 CRUD demo</p>
        <h1>Event plans</h1>
        <p>
          <span className="badge">
            Plans you create here exist only while this app is running —
            nothing is saved to an account or kept after the server
            restarts.
          </span>
        </p>
        <p className="actions">
          <Link className="btn-primary" href="/event-plans/new">
            Create a new event plan
          </Link>
        </p>

        <Suspense fallback={<p>Loading event plans...</p>}>
          <EventPlanList />
        </Suspense>
      </section>
    </main>
  );
}
