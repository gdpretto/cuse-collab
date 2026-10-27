"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function DeleteEventPlanButton({ planId }: { planId: string }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    setDeleting(true);
    setError(null);
    try {
      const response = await fetch(`/api/event-plans/${planId}`, {
        method: "DELETE",
      });
      if (!response.ok && response.status !== 404) {
        throw new Error("Failed to delete event plan.");
      }
      router.refresh();
    } catch {
      setError("Couldn't delete that event plan. Please try again.");
      setDeleting(false);
    }
  }

  return (
    <span>
      <button
        type="button"
        className="btn-danger"
        onClick={handleDelete}
        disabled={deleting}
      >
        {deleting ? "Deleting..." : "Delete"}
      </button>
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </span>
  );
}
