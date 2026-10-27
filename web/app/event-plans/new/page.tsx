import { EventPlanForm } from "../EventPlanForm";

export default function NewEventPlanPage() {
  return (
    <main>
      <section className="intake">
        <p className="intro-line">D08 CRUD demo</p>
        <h1>Create an event plan</h1>
        <EventPlanForm mode="create" />
      </section>
    </main>
  );
}
