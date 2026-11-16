import { randomUUID } from "crypto";
import {
  EventPlan,
  EventPlanInput,
  EventPlanValidationErrors,
} from "./event-plan";
import { isSampleOrganization } from "./sample-organizations";

// In-memory only: this store resets whenever the server restarts and is
// shared by anyone using the app while it's running. It intentionally does
// NOT persist to a database — see the "Event Plan" scope note in the plan
// doc for why that matches, rather than violates, CuseCollab's no-saved-
// sessions rule for this class assignment.
//
// Stored on `globalThis` rather than a plain module-level array: Next.js
// compiles Route Handlers and Server Component pages into separate module
// graphs ("layers"), so a plain `const plans = []` here gets a distinct
// copy per layer and API-created plans silently never show up on the page.
// `globalThis` is the one thing every layer shares within the same Node
// process, so the array actually stays one store across routes.
declare global {
  var __cuseCollabEventPlans: EventPlan[] | undefined;
}

const plans: EventPlan[] = (globalThis.__cuseCollabEventPlans ??= []);

export class EventPlanValidationError extends Error {
  readonly fieldErrors: EventPlanValidationErrors;

  constructor(fieldErrors: EventPlanValidationErrors) {
    super("Event plan validation failed");
    this.name = "EventPlanValidationError";
    this.fieldErrors = fieldErrors;
  }
}

function validate(
  input: Partial<EventPlanInput>
): EventPlanValidationErrors {
  const errors: EventPlanValidationErrors = {};

  const organizationName = input.organizationName?.trim();
  if (!organizationName) {
    errors.organizationName = "Select the planning organization.";
  } else if (!isSampleOrganization(organizationName)) {
    errors.organizationName = "Choose an organization from the list.";
  }

  const requiredTextFields: Array<{
    key: "eventDescription" | "goal" | "audience";
    message: string;
  }> = [
    { key: "eventDescription", message: "Describe the event." },
    { key: "goal", message: "Enter a goal for the event." },
    { key: "audience", message: "Enter the intended audience." },
  ];

  for (const { key, message } of requiredTextFields) {
    if (!input[key]?.trim()) {
      errors[key] = message;
    }
  }

  return errors;
}

export function listEventPlans(): EventPlan[] {
  return [...plans].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getEventPlan(id: string): EventPlan | undefined {
  return plans.find((plan) => plan.id === id);
}

export function createEventPlan(input: Partial<EventPlanInput>): EventPlan {
  const errors = validate(input);
  if (Object.keys(errors).length > 0) {
    throw new EventPlanValidationError(errors);
  }

  const plan: EventPlan = {
    id: randomUUID(),
    organizationName: input.organizationName!.trim(),
    eventDescription: input.eventDescription!.trim(),
    goal: input.goal!.trim(),
    audience: input.audience!.trim(),
    timeframe: input.timeframe?.trim() || undefined,
    createdAt: new Date().toISOString(),
  };

  plans.push(plan);
  return plan;
}

export function updateEventPlan(
  id: string,
  input: Partial<EventPlanInput>
): EventPlan | undefined {
  const existing = plans.find((plan) => plan.id === id);
  if (!existing) {
    return undefined;
  }

  const errors = validate(input);
  if (Object.keys(errors).length > 0) {
    throw new EventPlanValidationError(errors);
  }

  existing.organizationName = input.organizationName!.trim();
  existing.eventDescription = input.eventDescription!.trim();
  existing.goal = input.goal!.trim();
  existing.audience = input.audience!.trim();
  existing.timeframe = input.timeframe?.trim() || undefined;

  return existing;
}

export function deleteEventPlan(id: string): boolean {
  const index = plans.findIndex((plan) => plan.id === id);
  if (index === -1) {
    return false;
  }
  plans.splice(index, 1);
  return true;
}
