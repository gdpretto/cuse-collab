// D11 regression check: confirms a plan created through the API actually
// shows up on the server-rendered /event-plans page. This is exactly the
// bug this project hit once already (see lib/event-plan-store.ts) — Next.js
// compiles Route Handlers and Server Component pages into separate module
// graphs, so a naive shared array can silently diverge between them.
//
// Jest can't catch this: it runs entirely in one Node process/module
// registry, so it never reproduces Next's real build-time layer split —
// and Jest can't even render the async Server Components that render this
// page in the first place (see https://nextjs.org/docs/app/guides/testing/jest).
// This script is the only thing in the project that actually exercises
// that boundary, by talking to a real running server over real HTTP.
//
// Needs a real Next.js server already running:
//   npm run dev        (in one terminal)
//   node scripts/d11-event-plan-regression-check.mjs   (in another)
//
// No API key, no auth, no dependencies — just the built-in fetch.

const BASE_URL = "http://localhost:3000";

async function main() {
  const marker = `D11 regression check ${new Date().toISOString()}`;

  const createResponse = await fetch(`${BASE_URL}/api/event-plans`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      organizationName: "EcoReps",
      eventDescription: marker,
      goal: "Confirm the API and the page agree on what exists",
      audience: "Discovery Log reviewer",
    }),
  });

  if (createResponse.status !== 201) {
    throw new Error(
      `Expected 201 from POST, got ${createResponse.status}. Is the dev server running?`
    );
  }

  const { plan } = await createResponse.json();
  console.log(`Created plan ${plan.id} via the API.`);

  const apiListResponse = await fetch(`${BASE_URL}/api/event-plans`);
  const { plans } = await apiListResponse.json();
  const foundInApi = plans.some((p) => p.id === plan.id);
  console.log(`Found in GET /api/event-plans: ${foundInApi}`);

  const pageResponse = await fetch(`${BASE_URL}/event-plans`);
  const pageHtml = await pageResponse.text();
  const foundOnPage = pageHtml.includes(marker);
  console.log(`Found in rendered /event-plans HTML: ${foundOnPage}`);

  // Clean up the test plan so it doesn't linger in the shared in-memory store.
  await fetch(`${BASE_URL}/api/event-plans/${plan.id}`, { method: "DELETE" });

  if (!foundInApi || !foundOnPage) {
    console.error(
      "REGRESSION DETECTED: the API and the page disagree about what plans exist."
    );
    process.exitCode = 1;
    return;
  }

  console.log("PASS: the API and the rendered page agree.");
}

main().catch((error) => {
  console.error("Regression check failed to run:", error);
  process.exitCode = 1;
});
