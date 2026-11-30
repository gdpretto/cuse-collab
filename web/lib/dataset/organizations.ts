// SAMPLE dataset standing in for the real Syracuse dataset, which has not
// been sourced or validated yet (see docs/02-prd.md §13, item 1; CLAUDE.md
// "Current Implementation Status"). These are clearly fictional student
// organizations, not claims about real, currently-operating SU clubs.
// Extends the D08 CRUD feature's flat SAMPLE_ORGANIZATIONS name list
// (web/lib/sample-organizations.ts) with the structured fields (mission,
// audience, topics) the recommendation engine needs to do real matching.
// The first five names and their descriptions come directly from the
// already-approved design prototype (docs/design/prototype/results.html),
// not invented fresh for this feature.

export interface SampleOrganization {
  id: string;
  name: string;
  mission: string;
  category: string;
  audienceTags: string[];
  topicTags: string[];
}

export const ORGANIZATIONS: SampleOrganization[] = [
  {
    id: "eco-reps",
    name: "EcoReps",
    mission:
      "Runs a campus-wide clothing and textile recycling drive each fall and promotes sustainable habits among students.",
    category: "Sustainability",
    audienceTags: ["sustainability-minded students", "all students"],
    topicTags: ["sustainability", "recycling", "clothing", "repair", "environment"],
  },
  {
    id: "fashion-retail-studies",
    name: "Fashion & Retail Studies Student Association",
    mission:
      "Connects fashion and retail students with industry panels, styling workshops, and career nights.",
    category: "Academic/Professional",
    audienceTags: ["fashion-interested students", "retail students"],
    topicTags: ["fashion", "retail", "styling", "career", "industry"],
  },
  {
    id: "campus-thrift-exchange",
    name: "Campus Thrift Exchange",
    mission:
      "Runs recurring clothing swaps and pop-up thrift sales for students looking for a low-cost wardrobe refresh.",
    category: "Sustainability",
    audienceTags: ["budget-conscious students", "fashion-interested students"],
    topicTags: ["clothing", "thrift", "swap", "sustainability", "fashion"],
  },
  {
    id: "residence-hall-association",
    name: "Residence Hall Association",
    mission:
      "Organizes community events for students living on campus, from social nights to skill-building workshops.",
    category: "Campus Life",
    audienceTags: ["on-campus residents", "all students"],
    topicTags: ["community", "residence", "social", "wellness"],
  },
  {
    id: "sustainability-office",
    name: "Sustainability Office",
    mission:
      "Runs Green Week programming, including repair cafes and sustainability-focused tabling.",
    category: "Sustainability",
    audienceTags: ["sustainability-minded students", "all students"],
    topicTags: ["sustainability", "repair", "environment", "green week"],
  },
  {
    id: "wellness-mindfulness-collective",
    name: "Wellness & Mindfulness Collective",
    mission:
      "Hosts drop-in mindfulness sessions and stress-relief programming around exam periods.",
    category: "Health & Wellness",
    audienceTags: ["all students"],
    topicTags: ["wellness", "mindfulness", "mental health", "stress relief", "self-care"],
  },
  {
    id: "global-cultures-society",
    name: "Global Cultures Society",
    mission:
      "Celebrates the international student community through food, heritage, and cultural exchange events.",
    category: "Culture",
    audienceTags: ["international students", "all students"],
    topicTags: ["culture", "heritage", "international", "food", "diversity"],
  },
  {
    id: "board-games-tabletop-guild",
    name: "Board Games & Tabletop Guild",
    mission:
      "Runs weekly tabletop game nights and an annual strategy-game tournament.",
    category: "Hobby/Social",
    audienceTags: ["all students"],
    topicTags: ["games", "tabletop", "strategy", "social", "community"],
  },
];
