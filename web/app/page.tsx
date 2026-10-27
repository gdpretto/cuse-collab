import Link from "next/link";

export default function Home() {
  return (
    <main>
      <span className="badge">Work in progress — IST300 capstone</span>
      <h1>CuseCollab</h1>
      <p className="lede">
        Event planning and collaboration discovery for Syracuse University
        student organizations.
      </p>
      <p>
        <Link href="/event-plans">Event plans (D08 CRUD demo)</Link>
      </p>
    </main>
  );
}
