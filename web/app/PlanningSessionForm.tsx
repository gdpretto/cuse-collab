"use client";

import { FormEvent, useState } from "react";
import { ORGANIZATIONS, SampleOrganization } from "@/lib/dataset/organizations";
import { EventTimingStatus, formatIsoDateLong } from "@/lib/date-utils";
import {
  CollaboratorResult,
  PlanningSessionValidationErrors,
  ProgrammingGapResult,
  ProgrammingGapThemeCount,
  SimilarEventResult,
} from "@/lib/recommendation-engine";

// Fixed, sensible display order for the real organizationType values in
// the dataset — not alphabetical, so governing councils and their
// chapters read in a natural order. "Other" below is a defensive
// fallback only: every organization in the dataset today has one of
// these three types (it's a required field, not optional), but grouping
// fails safe instead of silently dropping an organization if that ever
// changes.
const ORG_GROUP_ORDER: SampleOrganization["organizationType"][] = [
  "RSO",
  "Greek Governing Council",
  "Greek Chapter",
];
const ORG_GROUP_LABELS: Record<SampleOrganization["organizationType"], string> = {
  RSO: "RSOs",
  "Greek Governing Council": "Greek Governing Councils",
  "Greek Chapter": "Greek Chapters",
};

interface OrganizationGroup {
  key: string;
  label: string;
  organizations: SampleOrganization[];
}

// Computed once from the static dataset, not per render. Exported so the
// grouping logic itself (order, labels, no organization lost or
// miscategorized) can be tested directly — see
// app/__tests__/PlanningSessionForm.grouping.test.ts. This project's Jest
// config deliberately runs in a plain "node" environment with no React
// rendering/jsdom (see jest.config.mjs), so UI interaction itself
// (typing, clicking, tab order) is verified manually/via the live dev
// server instead of an automated component test.
export const ORGANIZATION_GROUPS: OrganizationGroup[] = (() => {
  const known = new Set<string>(ORG_GROUP_ORDER);
  const groups: OrganizationGroup[] = ORG_GROUP_ORDER.map((type) => ({
    key: type,
    label: ORG_GROUP_LABELS[type],
    organizations: ORGANIZATIONS.filter((org) => org.organizationType === type),
  })).filter((group) => group.organizations.length > 0);
  const unclassified = ORGANIZATIONS.filter(
    (org) => !known.has(org.organizationType)
  );
  if (unclassified.length > 0) {
    groups.push({ key: "other", label: "Other", organizations: unclassified });
  }
  return groups;
})();

interface SessionResult {
  collaborators: CollaboratorResult;
  similarEvents: SimilarEventResult;
  programmingGap: ProgrammingGapResult;
}

interface SessionSummary {
  organizationNames: string[];
  unlistedOrganizationName: string;
  eventDescription: string;
  goal: string;
  audience: string;
  timeframe: string;
}

function formatEventDate(date: string | undefined): string | null {
  return date ? formatIsoDateLong(date) : null;
}

const STATUS_LABELS: Record<EventTimingStatus, string> = {
  past: "Past",
  today: "Happening today",
  upcoming: "Upcoming",
  unknown: "Date not confirmed",
};

export function PlanningSessionForm() {
  const [selectedOrgIds, setSelectedOrgIds] = useState<string[]>([]);
  const [orgSearch, setOrgSearch] = useState("");
  const [orgNotListed, setOrgNotListed] = useState(false);
  const [unlistedOrgName, setUnlistedOrgName] = useState("");
  const [eventDescription, setEventDescription] = useState("");
  const [goal, setGoal] = useState("");
  const [audience, setAudience] = useState("");
  const [timeframe, setTimeframe] = useState("");
  const [fieldErrors, setFieldErrors] = useState<PlanningSessionValidationErrors>(
    {}
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SessionResult | null>(null);
  const [summary, setSummary] = useState<SessionSummary | null>(null);

  function toggleOrg(id: string) {
    setSelectedOrgIds((prev) =>
      prev.includes(id) ? prev.filter((existing) => existing !== id) : [...prev, id]
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFormError(null);
    setFieldErrors({});
    setResult(null);

    const trimmedUnlistedOrgName = orgNotListed ? unlistedOrgName.trim() : "";

    try {
      const response = await fetch("/api/planning-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planningOrganizationIds: selectedOrgIds,
          unlistedOrganizationName: trimmedUnlistedOrgName,
          eventDescription,
          goal,
          audience,
          timeframe,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        } else {
          setFormError(data.error ?? "Something went wrong. Please try again.");
        }
        return;
      }

      const data = await response.json();
      setResult(data);
      setSummary({
        organizationNames: ORGANIZATIONS.filter((org) =>
          selectedOrgIds.includes(org.id)
        ).map((org) => org.name),
        unlistedOrganizationName: trimmedUnlistedOrgName,
        eventDescription,
        goal,
        audience,
        timeframe,
      });
    } catch {
      setFormError("Couldn't reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="intake">
      <span className="badge">
        Real, sourced data — 20 real Syracuse organizations and 4 real,
        dated events, each cited to a public source. Not a comprehensive
        directory of campus organizations or events.
      </span>
      <p className="intro-line">
        Student org event planning, grounded in what&apos;s already happening on
        campus
      </p>
      <h1>Tell us about your event idea</h1>
      <p className="lede">
        Share a few details and CuseCollab will surface organizations worth
        approaching and similar events already on campus. No account needed.
      </p>

      <form className="intake-form" onSubmit={handleSubmit} noValidate>
        {formError && (
          <p className="field-error" role="alert">
            {formError}
          </p>
        )}

        <div className="field">
          <fieldset>
            <legend>Which organization(s) are planning this event?</legend>

            <div className="org-search">
              <label htmlFor="org-search">Search organizations</label>
              <input
                id="org-search"
                type="text"
                value={orgSearch}
                onChange={(e) => setOrgSearch(e.target.value)}
                placeholder="e.g. &quot;Psychology&quot; or &quot;Council&quot;"
              />
            </div>

            {selectedOrgIds.length > 0 && (
              <p className="org-selected-summary" aria-live="polite">
                Selected:{" "}
                {ORGANIZATIONS.filter((org) => selectedOrgIds.includes(org.id))
                  .map((org) => org.name)
                  .join(", ")}
              </p>
            )}

            {(() => {
              const query = orgSearch.trim().toLowerCase();
              const visibleGroups = ORGANIZATION_GROUPS.map((group) => ({
                ...group,
                organizations: group.organizations.filter((org) =>
                  query ? org.name.toLowerCase().includes(query) : true
                ),
              })).filter((group) => group.organizations.length > 0);

              if (visibleGroups.length === 0) {
                return (
                  <p className="hint">
                    No organizations match &quot;{orgSearch}&quot;. You can
                    still use &quot;My organization isn&apos;t listed
                    here&quot; below.
                  </p>
                );
              }

              return visibleGroups.map((group) => (
                <div
                  className="org-group"
                  role="group"
                  aria-labelledby={`org-group-${group.key}-heading`}
                  key={group.key}
                >
                  <p className="org-group-heading" id={`org-group-${group.key}-heading`}>
                    {group.label}
                  </p>
                  {group.organizations.map((org) => (
                    <div key={org.id}>
                      <label>
                        <input
                          type="checkbox"
                          checked={selectedOrgIds.includes(org.id)}
                          onChange={() => toggleOrg(org.id)}
                        />{" "}
                        {org.name}
                      </label>
                    </div>
                  ))}
                </div>
              ));
            })()}

            <div>
              <label>
                <input
                  type="checkbox"
                  checked={orgNotListed}
                  onChange={(e) => setOrgNotListed(e.target.checked)}
                />{" "}
                My organization isn&apos;t listed here
              </label>
            </div>
          </fieldset>
          {orgNotListed && (
            <div className="field">
              <label htmlFor="unlisted-org-name">
                Your organization&apos;s name
              </label>
              <input
                id="unlisted-org-name"
                type="text"
                value={unlistedOrgName}
                onChange={(e) => setUnlistedOrgName(e.target.value)}
              />
              <p className="hint">
                Your organization isn&apos;t currently available in
                CuseCollab&apos;s dataset — we won&apos;t guess or substitute
                another one. Typing a name here{" "}
                <strong>
                  does not create an account and does not register or verify
                  your organization
                </strong>
                . It&apos;s used only to generate recommendations for this
                session and to make sure we don&apos;t recommend your own
                organization back to you, and it isn&apos;t saved anywhere
                after this session ends.
              </p>
            </div>
          )}
          {fieldErrors.planningOrganizationIds && (
            <p className="field-error" role="alert">
              {fieldErrors.planningOrganizationIds}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="eventDescription">What&apos;s the event?</label>
          <textarea
            id="eventDescription"
            rows={4}
            value={eventDescription}
            onChange={(e) => setEventDescription(e.target.value)}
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
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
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
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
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
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
            aria-describedby="timeframe-hint"
          />
          <p className="hint" id="timeframe-hint">
            A specific date (e.g., &quot;December 11, 2026&quot;) lets us flag
            same-day and same-academic-year events. A vague answer like
            &quot;sometime next semester&quot; is fine too — we just won&apos;t
            guess an exact date from it.
          </p>
        </div>

        <div className="actions">
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Finding recommendations..." : "Get recommendations"}
          </button>
          <p className="hint">
            No login. Nothing you enter here is saved after this session.
          </p>
        </div>
      </form>

      {result && summary && (
        <PlanningSessionResults result={result} summary={summary} />
      )}
    </section>
  );
}

function planningOrganizationsDisplay(summary: SessionSummary): string {
  const names = [...summary.organizationNames];
  if (summary.unlistedOrganizationName) {
    names.push(`${summary.unlistedOrganizationName} (not in dataset)`);
  }
  return names.join(", ") || "None selected";
}

function summaryText(summary: SessionSummary): string {
  const lines = [
    `Planning organization(s): ${planningOrganizationsDisplay(summary)}`,
    `Event: ${summary.eventDescription}`,
    `Goal: ${summary.goal}`,
    `Audience: ${summary.audience}`,
  ];
  if (summary.timeframe) {
    lines.push(`Timeframe: ${summary.timeframe}`);
  }
  return lines.join("\n");
}

function PlanningSessionSummary({ summary }: { summary: SessionSummary }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(summaryText(summary));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access can fail (permissions, insecure context, etc.) —
      // not a core feature, so fail quietly rather than showing an error.
    }
  }

  return (
    <section className="event-recap">
      <p className="recap-label">Your event idea</p>
      <h2>{summary.eventDescription}</h2>
      <dl className="recap-meta">
        <div>
          <dt>Planning organization(s)</dt>
          <dd>{planningOrganizationsDisplay(summary)}</dd>
        </div>
        <div>
          <dt>Goal</dt>
          <dd>{summary.goal}</dd>
        </div>
        <div>
          <dt>Audience</dt>
          <dd>{summary.audience}</dd>
        </div>
        {summary.timeframe && (
          <div>
            <dt>Timeframe</dt>
            <dd>{summary.timeframe}</dd>
          </div>
        )}
      </dl>
      <p className="actions">
        <button type="button" className="btn-ghost" onClick={handleCopy}>
          {copied ? "Copied!" : "Copy summary"}
        </button>
      </p>
    </section>
  );
}

function PlanningSessionResults({
  result,
  summary,
}: {
  result: SessionResult;
  summary: SessionSummary;
}) {
  return (
    <>
      <PlanningSessionSummary summary={summary} />

      <section className="rec-section collab" aria-labelledby="collab-heading">
        <span className="section-tab" id="collab-heading">
          Potential collaborators
        </span>
        <hr className="section-rule" />
        <p className="section-intro">
          Organizations that haven&apos;t been contacted — just ones worth
          considering, based on what they already do.
        </p>
        {result.collaborators.matches.length === 0 ? (
          <div className="empty-panel">
            <h3>No close matches yet</h3>
            <p>{result.collaborators.noMatchMessage}</p>
          </div>
        ) : (
          <div className="card-grid">
            {result.collaborators.matches.map((match) => (
              <article className="card org-card" key={match.organization.id}>
                <h3>{match.organization.name}</h3>
                <p className="why">
                  <strong>Why this match:</strong> {match.explanation}
                </p>
                <div className="org-meta">
                  <p>
                    <span>Category</span>
                    <span>{match.organization.category}</span>
                  </p>
                  {match.organization.organizationType === "Greek Chapter" && (
                    <p>
                      <span>Council</span>
                      <span>{match.organization.affiliatedCouncil}</span>
                    </p>
                  )}
                  <p>
                    <span>Mission</span>
                    <span>{match.organization.mission}</span>
                  </p>
                </div>
                <p className="source-link">
                  <a
                    href={match.organization.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View official Syracuse source for ${match.organization.name} (opens in a new tab)`}
                  >
                    View source: {match.organization.sourceName}
                  </a>
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="rec-section events" aria-labelledby="events-heading">
        <span className="section-tab" id="events-heading">
          Similar events on campus
        </span>
        <hr className="section-rule" />
        <p className="section-intro">
          Documented Syracuse events that share similar themes with your idea.
        </p>
        {result.similarEvents.timeframeNotice && (
          <p className="hint timeframe-notice" role="status">
            {result.similarEvents.timeframeNotice}
          </p>
        )}
        {result.similarEvents.matches.length === 0 ? (
          <div className="empty-panel">
            <h3>No similar events found</h3>
            <p>{result.similarEvents.noMatchMessage}</p>
          </div>
        ) : (
          <div className="card-grid">
            {result.similarEvents.matches.map((match) => (
              <article className="card event-card" key={match.event.id}>
                <h3>{match.event.name}</h3>
                {match.hostOrganization && (
                  <p className="host">
                    Hosted by {match.hostOrganization.name}
                    {!match.event.organizerConfirmed &&
                      " (inferred from the event's own title, not independently confirmed by the source)"}
                  </p>
                )}
                <p className="event-meta-row">
                  {formatEventDate(match.event.date) && (
                    <span className="event-date">
                      {formatEventDate(match.event.date)}
                    </span>
                  )}
                  <span className={`status-badge status-${match.status}`}>
                    {STATUS_LABELS[match.status]}
                  </span>
                  {match.isSameDayAsReferenceDate && (
                    <span className="status-badge status-same-day">
                      Same day as your planned timeframe
                    </span>
                  )}
                </p>
                <p className="why">
                  <strong>Why this is similar:</strong> {match.explanation}
                </p>
                <p className="source-link">
                  <a
                    href={match.event.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View official Syracuse source for ${match.event.name} (opens in a new tab)`}
                  >
                    View source: {match.event.sourceName}
                  </a>
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      <ProgrammingGapSection gap={result.programmingGap} />

      <section className="next-steps" aria-labelledby="next-steps-heading">
        <h2 id="next-steps-heading">Next steps</h2>
        <ul>
          <li>Review the potential partners and events shown above.</li>
          <li>
            Reach out through official campus channels — CuseCollab doesn&apos;t
            contact organizations for you.
          </li>
          <li>
            Verify upcoming events directly with the organization before
            making scheduling decisions; this data is sourced but not live.
          </li>
        </ul>
      </section>
    </>
  );
}

const GAP_STATUS_HEADINGS: Record<ProgrammingGapResult["status"], string> = {
  "insufficient-data": "Not enough data yet",
  "no-clear-difference": "No clear difference yet",
  observation: "A theme appears less often",
};

function ProgrammingGapSection({ gap }: { gap: ProgrammingGapResult }) {
  return (
    <section className="rec-section gap" aria-labelledby="gap-heading">
      <span className="section-tab" id="gap-heading">
        Programming coverage
      </span>
      <hr className="section-rule" />
      <p className="section-intro">
        A dataset-wide snapshot of which event themes CuseCollab has
        documented so far — not personalized to the event idea above.
      </p>
      <p className="gap-scope">
        Based on <strong>{gap.totalEventsAnalyzed} documented event
        {gap.totalEventsAnalyzed === 1 ? "" : "s"}</strong> in CuseCollab&apos;s
        dataset — not a complete record of Syracuse programming.
      </p>
      <div className={gap.status === "insufficient-data" ? "empty-panel" : "gap-panel"}>
        <h3>{GAP_STATUS_HEADINGS[gap.status]}</h3>
        <p>{gap.explanation}</p>
        {gap.themesConsidered.length > 0 && (
          <GapThemeBreakdown
            themes={gap.themesConsidered}
            qualifyingThemes={
              gap.status === "insufficient-data" ? undefined : gap.qualifyingThemes
            }
          />
        )}
      </div>
    </section>
  );
}

function GapThemeBreakdown({
  themes,
  qualifyingThemes,
}: {
  themes: ProgrammingGapThemeCount[];
  qualifyingThemes?: ProgrammingGapThemeCount[];
}) {
  const qualifyingThemeNames = new Set(
    (qualifyingThemes ?? []).map((t) => t.theme)
  );
  return (
    <dl className="gap-breakdown">
      {themes.map((t) => (
        <div key={t.theme}>
          <dt>{t.theme}</dt>
          <dd>
            {t.eventCount} event{t.eventCount === 1 ? "" : "s"}
            {qualifyingThemes && !qualifyingThemeNames.has(t.theme)
              ? " (not enough data to compare)"
              : ""}
          </dd>
        </div>
      ))}
    </dl>
  );
}
