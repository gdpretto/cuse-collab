"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { EventPlanInput, EventPlanValidationErrors } from "@/lib/event-plan";
import { SAMPLE_ORGANIZATIONS } from "@/lib/sample-organizations";

const emptyValues: EventPlanInput = {
  organizationName: "",
  eventDescription: "",
  goal: "",
  audience: "",
  timeframe: "",
};

type EventPlanFormProps = {
  mode: "create" | "edit";
  planId?: string;
  initialValues?: EventPlanInput;
};

export function EventPlanForm({
  mode,
  planId,
  initialValues,
}: EventPlanFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<EventPlanInput>(
    initialValues ?? emptyValues
  );
  const [fieldErrors, setFieldErrors] = useState<EventPlanValidationErrors>(
    {}
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function updateField<K extends keyof EventPlanInput>(
    key: K,
    value: EventPlanInput[K]
  ) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFormError(null);
    setFieldErrors({});

    const url =
      mode === "create" ? "/api/event-plans" : `/api/event-plans/${planId}`;
    const method = mode === "create" ? "POST" : "PUT";

    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (response.status === 404) {
        setFormError(
          "This event plan no longer exists. It may have already been deleted."
        );
        return;
      }

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        } else {
          setFormError(data.error ?? "Something went wrong. Please try again.");
        }
        return;
      }

      router.push("/event-plans");
      router.refresh();
    } catch {
      setFormError("Couldn't reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="intake-form" onSubmit={handleSubmit} noValidate>
      {formError && (
        <p className="field-error" role="alert">
          {formError}
        </p>
      )}

      <div className="field">
        <label htmlFor="organizationName">Planning organization</label>
        <select
          id="organizationName"
          value={values.organizationName}
          onChange={(event) =>
            updateField("organizationName", event.target.value)
          }
        >
          <option value="">Select an organization</option>
          {SAMPLE_ORGANIZATIONS.map((organization) => (
            <option key={organization} value={organization}>
              {organization}
            </option>
          ))}
        </select>
        {fieldErrors.organizationName && (
          <p className="field-error" role="alert">
            {fieldErrors.organizationName}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="eventDescription">What&apos;s the event?</label>
        <textarea
          id="eventDescription"
          rows={4}
          value={values.eventDescription}
          onChange={(event) =>
            updateField("eventDescription", event.target.value)
          }
        />
        {fieldErrors.eventDescription && (
          <p className="field-error" role="alert">
            {fieldErrors.eventDescription}
          </p>
        )}
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="goal">What&apos;s the goal?</label>
          <input
            id="goal"
            type="text"
            value={values.goal}
            onChange={(event) => updateField("goal", event.target.value)}
          />
          {fieldErrors.goal && (
            <p className="field-error" role="alert">
              {fieldErrors.goal}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="audience">Who&apos;s it for?</label>
          <input
            id="audience"
            type="text"
            value={values.audience}
            onChange={(event) => updateField("audience", event.target.value)}
          />
          {fieldErrors.audience && (
            <p className="field-error" role="alert">
              {fieldErrors.audience}
            </p>
          )}
        </div>
      </div>

      <div className="field">
        <label htmlFor="timeframe">
          When are you hoping to hold it? (optional)
        </label>
        <input
          id="timeframe"
          type="text"
          value={values.timeframe ?? ""}
          onChange={(event) => updateField("timeframe", event.target.value)}
        />
      </div>

      <div className="actions">
        <button className="btn-primary" type="submit" disabled={submitting}>
          {submitting
            ? "Saving..."
            : mode === "create"
              ? "Create event plan"
              : "Save changes"}
        </button>
        <p className="hint">No login. Nothing here is saved permanently.</p>
      </div>
    </form>
  );
}
