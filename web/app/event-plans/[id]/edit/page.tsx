import { Suspense } from "react";
import { EditEventPlan } from "./EditEventPlan";

export default function EditEventPlanPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main>
      <Suspense fallback={<p>Loading...</p>}>
        <EditEventPlan params={params} />
      </Suspense>
    </main>
  );
}
