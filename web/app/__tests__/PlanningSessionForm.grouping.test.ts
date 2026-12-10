// Tests the organization-selector grouping logic (Stage 5): grouping by
// the real organizationType field must never lose, duplicate, or
// misclassify an organization. This only imports a module-level constant
// computed from the static dataset — it never renders the component or
// calls a React hook, so it's safe under this project's plain "node" Jest
// environment (see jest.config.mjs). Search/typing/click/keyboard
// behavior is verified manually against the live dev server instead —
// there's no component-rendering test harness in this project, and adding
// one (jsdom + a rendering library) was explicitly out of scope for this
// change.
import { ORGANIZATION_GROUPS } from "../PlanningSessionForm";
import { ORGANIZATIONS } from "../../lib/dataset/organizations";

describe("ORGANIZATION_GROUPS: grouping organizations by real organizationType", () => {
  it("includes every organization in the dataset exactly once, across all groups", () => {
    const groupedIds = ORGANIZATION_GROUPS.flatMap((group) =>
      group.organizations.map((org) => org.id)
    );
    expect(groupedIds.length).toBe(ORGANIZATIONS.length);
    expect(new Set(groupedIds).size).toBe(ORGANIZATIONS.length);
    const datasetIds = new Set(ORGANIZATIONS.map((org) => org.id));
    for (const id of groupedIds) {
      expect(datasetIds.has(id)).toBe(true);
    }
  });

  it("every organization in a group actually has that group's organizationType", () => {
    for (const group of ORGANIZATION_GROUPS) {
      if (group.key === "other") {
        continue;
      }
      for (const org of group.organizations) {
        expect(org.organizationType).toBe(group.key);
      }
    }
  });

  it("orders groups as RSOs, then Greek Governing Councils, then Greek Chapters", () => {
    const labels = ORGANIZATION_GROUPS.map((group) => group.label);
    expect(labels).toEqual([
      "RSOs",
      "Greek Governing Councils",
      "Greek Chapters",
    ]);
  });

  it("has no 'Other' group today, since every real organization has a known organizationType", () => {
    const keys = ORGANIZATION_GROUPS.map((group) => group.key);
    expect(keys).not.toContain("other");
  });

  it("never produces an empty group", () => {
    for (const group of ORGANIZATION_GROUPS) {
      expect(group.organizations.length).toBeGreaterThan(0);
    }
  });
});
