// SAMPLE dataset standing in for the real Syracuse dataset (see
// organizations.ts for the full explanation). "Campus Closet Swap" and
// "Green Week Repair Café" are the exact illustrative events from the
// already-approved design prototype (docs/design/prototype/results.html),
// not new inventions. The rest extend the same clearly-fictional style to
// cover the other sample organizations' topic areas.

export interface SampleEvent {
  id: string;
  name: string;
  hostOrganizationId: string;
  description: string;
  date?: string; // ISO date (YYYY-MM-DD), when known (FR-13: "when available")
  topicTags: string[];
  audienceTags: string[];
}

export const EVENTS: SampleEvent[] = [
  {
    id: "campus-closet-swap",
    name: "Campus Closet Swap",
    hostOrganizationId: "residence-hall-association",
    description:
      "A free clothing exchange open to all students, held once per semester in a residence hall common space.",
    date: "2025-10-01",
    topicTags: ["clothing", "swap", "sustainability"],
    audienceTags: ["all students"],
  },
  {
    id: "green-week-repair-cafe",
    name: "Green Week Repair Café",
    hostOrganizationId: "sustainability-office",
    description:
      "Pairs a hands-on repair workshop with a sustainability message.",
    date: "2025-04-15",
    topicTags: ["sustainability", "repair", "environment"],
    audienceTags: ["sustainability-minded students"],
  },
  {
    id: "thrift-pop-up-sale",
    name: "Thrift Pop-Up Sale",
    hostOrganizationId: "campus-thrift-exchange",
    description: "A one-day pop-up sale of donated secondhand clothing.",
    date: "2025-11-12",
    topicTags: ["clothing", "thrift", "fashion"],
    audienceTags: ["budget-conscious students"],
  },
  {
    id: "styling-panel-night",
    name: "Styling Panel Night",
    hostOrganizationId: "fashion-retail-studies",
    description:
      "An industry panel on personal styling and retail careers.",
    date: "2025-02-20",
    topicTags: ["fashion", "career", "styling", "industry"],
    audienceTags: ["fashion-interested students"],
  },
  {
    id: "mindful-mornings",
    name: "Mindful Mornings",
    hostOrganizationId: "wellness-mindfulness-collective",
    description: "Weekly drop-in guided meditation sessions.",
    date: "2025-09-10",
    topicTags: ["wellness", "mindfulness", "self-care"],
    audienceTags: ["all students"],
  },
  {
    id: "stress-less-week",
    name: "Stress-Less Week",
    hostOrganizationId: "wellness-mindfulness-collective",
    description:
      "A week of stress-relief programming during finals period.",
    date: "2025-12-08",
    topicTags: ["wellness", "mental health", "stress relief"],
    audienceTags: ["all students"],
  },
  {
    id: "global-food-festival",
    name: "Global Food Festival",
    hostOrganizationId: "global-cultures-society",
    description:
      "A campus-wide festival featuring food and performances from different cultures.",
    date: "2025-10-24",
    topicTags: ["culture", "food", "international"],
    audienceTags: ["all students"],
  },
  {
    id: "heritage-night",
    name: "Heritage Night",
    hostOrganizationId: "global-cultures-society",
    description: "An evening of heritage showcases and storytelling.",
    date: "2026-03-05",
    topicTags: ["culture", "heritage", "diversity"],
    audienceTags: ["all students"],
  },
  {
    id: "tabletop-tournament",
    name: "Tabletop Tournament",
    hostOrganizationId: "board-games-tabletop-guild",
    description: "An annual strategy board game tournament.",
    date: "2025-11-01",
    topicTags: ["games", "tabletop", "strategy"],
    audienceTags: ["all students"],
  },
  {
    id: "game-night-mixer",
    name: "Game Night Mixer",
    hostOrganizationId: "board-games-tabletop-guild",
    description: "A casual weekly social game night.",
    date: "2025-09-26",
    topicTags: ["games", "social", "community"],
    audienceTags: ["all students"],
  },
];
