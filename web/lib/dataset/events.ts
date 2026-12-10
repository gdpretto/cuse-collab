// REAL, SOURCED events, added alongside the organizations.ts rewrite in
// the same stage (see that file's header for the full explanation of why
// these are real rather than invented). These specific four exist now,
// instead of waiting for a later stage, because the only real events
// found during research are hosted by organizations that only exist in
// the new real organizations.ts — keeping the old fictional events would
// have left them pointing at organization ids that no longer exist.
//
// This is a small, honestly-labeled set (not comprehensive), found via
// public events.syracuse.edu event pages and the "The Peel" weekly
// roundup — both public, no NetID login required. `date` is the real
// event date from the source; whether it reads as past or upcoming is
// computed at request time against the current date, not stored here, so
// it never goes stale.
export interface SampleEvent {
  id: string;
  name: string;
  hostOrganizationId: string;
  // Whether the cited source explicitly labels hostOrganizationId as this
  // event's organizer, vs. it being inferred some other way (see
  // psych-club-study-session below for the one case where this is
  // false). Stage 3 (2026-12-11) surfaces this in the UI rather than
  // only in a code comment, so the distinction is never silently lost.
  organizerConfirmed: boolean;
  description: string;
  date?: string; // ISO date (YYYY-MM-DD), when known (FR-13: "when available")
  topicTags: string[];
  audienceTags: string[];
  sourceUrl: string;
  sourceName: string;
  verifiedDate: string; // ISO date this record was last checked against sourceUrl
}

export const EVENTS: SampleEvent[] = [
  {
    id: "psych-club-winter-holidays",
    name: "Psychology Club Winter Holidays Event",
    hostOrganizationId: "psychology-club",
    organizerConfirmed: true,
    description:
      "A celebration to end the semester and get into the holiday spirit, with festive activities and treats before finals.",
    date: "2026-12-01",
    topicTags: ["psychology", "social", "wellness", "holidays"],
    audienceTags: ["psychology students", "all students"],
    sourceUrl: "https://events.syracuse.edu/event/winter-holidays-event",
    sourceName: "Syracuse University Events Calendar",
    verifiedDate: "2026-12-10",
  },
  {
    id: "psych-club-study-session",
    name: "Psychology Club Study Session Event",
    // NOTE: the source page doesn't label an "organizer" field for this
    // entry — hostOrganizationId is inferred from the event's own name
    // ("Psychology Club Study Session Event"), not independently confirmed
    // by the source the way the other three events' organizers are. Low
    // risk (the org name is literally in the title), but don't describe
    // this one as "source-confirmed organizer" — only the name/date/time
    // are directly confirmed.
    hostOrganizationId: "psychology-club",
    organizerConfirmed: false,
    description:
      "A study session for psychology students, part of the club's regular semester programming.",
    date: "2026-12-08",
    topicTags: ["psychology", "academic", "study groups"],
    audienceTags: ["psychology students"],
    sourceUrl: "https://experience.syracuse.edu/the-peel/whats-happening-this-week/",
    sourceName: "Syracuse University \"The Peel\" weekly roundup",
    verifiedDate: "2026-12-10",
  },
  {
    id: "ifc-spring-meet-and-greet",
    name: "IFC Spring Meet and Greet",
    hostOrganizationId: "interfraternity-council",
    organizerConfirmed: true,
    description:
      "A recruitment event where students can meet Syracuse's fraternity chapters ahead of spring recruitment.",
    date: "2027-01-20",
    topicTags: ["greek life", "recruitment", "social", "community"],
    audienceTags: ["all students", "students interested in Greek life"],
    sourceUrl: "https://experience.syracuse.edu/the-peel/whats-happening-this-week/",
    sourceName: "Syracuse University \"The Peel\" weekly roundup",
    verifiedDate: "2026-12-10",
  },
  {
    id: "sga-wellness-drop-in",
    name: "SGA Wellness Drop-In",
    hostOrganizationId: "student-government-association",
    organizerConfirmed: true,
    description:
      "A recurring evening drop-in session offering wellness programming for students.",
    date: "2026-12-11",
    topicTags: ["wellness", "mental health", "student government"],
    audienceTags: ["all students"],
    sourceUrl: "https://experience.syracuse.edu/the-peel/whats-happening-this-week/",
    sourceName: "Syracuse University \"The Peel\" weekly roundup",
    verifiedDate: "2026-12-10",
  },
];
