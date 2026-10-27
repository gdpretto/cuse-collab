export interface EventPlan {
  id: string;
  organizationName: string;
  eventDescription: string;
  goal: string;
  audience: string;
  timeframe?: string;
  createdAt: string;
}

export interface EventPlanInput {
  organizationName: string;
  eventDescription: string;
  goal: string;
  audience: string;
  timeframe?: string;
}

export type EventPlanValidationErrors = Partial<
  Record<keyof EventPlanInput, string>
>;
