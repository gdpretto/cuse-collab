import Link from "next/link";
import { PlanningSessionForm } from "./PlanningSessionForm";

export default function Home() {
  return (
    <main>
      <PlanningSessionForm />
      <p className="footer-note">
        Separate from the planning flow above:{" "}
        <Link href="/event-plans">event plans (IST300 D08 CRUD demo)</Link>.
      </p>
    </main>
  );
}
