// Temporary fixture data for the D08 CRUD assignment only.
// US-01 calls for organizations to come from a real dataset, but that
// dataset has not been built yet (see CLAUDE.md / docs/02-prd.md). These
// names are reused from the example organizations already shown in
// docs/design/prototype/results.html so this feature doesn't invent new
// campus organizations. Replace with a real dataset lookup once one exists.
export const SAMPLE_ORGANIZATIONS = [
  "EcoReps",
  "Fashion & Retail Studies Student Association",
  "Campus Thrift Exchange",
  "Residence Hall Association",
  "Sustainability Office",
] as const;

export type SampleOrganization = (typeof SAMPLE_ORGANIZATIONS)[number];

export function isSampleOrganization(
  value: string
): value is SampleOrganization {
  return (SAMPLE_ORGANIZATIONS as readonly string[]).includes(value);
}
