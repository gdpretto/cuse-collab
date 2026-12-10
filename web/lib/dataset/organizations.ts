// REAL, SOURCED dataset of Syracuse University Recognized Student
// Organizations (RSOs). Replaces the earlier clearly-fictional placeholder
// set (see git history / docs/02-prd.md §13 item 1 for that history).
//
// IMPORTANT — what this is and isn't:
// - Every organization below is real, named, and currently documented by
//   an official Syracuse University public source (news.syr.edu,
//   experience.syracuse.edu). `sourceUrl` is that citation; `verifiedDate`
//   is the date this record was last checked against that source.
// - This is NOT a comprehensive directory. Syracuse's full, authoritative
//   RSO list lives on 'Cuse Activities (syracuse.campuslabs.com/engage),
//   which requires an SU NetID login to browse — it is not public, so
//   nothing from it is scraped or guessed here, per the project's
//   never-invent-data rule. This is a small, honestly-labeled, real subset
//   found via public SU News articles and public university pages.
// - `mission`/`category`/`topicTags`/`audienceTags` are this project's own
//   structured summary of each source's real description — not verbatim
//   quotes, but not invented either. Every fact traces back to the cited
//   source; nothing here describes an activity the source doesn't mention.
export interface SampleOrganization {
  id: string;
  name: string;
  mission: string;
  category: string;
  // Structured distinction (separate from the free-text `category` label)
  // between an ordinary RSO, a Greek governing council (IFC, Panhellenic —
  // these oversee multiple chapters and aren't themselves a chapter), and
  // an individual Greek-letter chapter (which belongs to exactly one
  // council). Not used for matching/filtering — recommendations must stay
  // based on topic/audience evidence, not this classification — it exists
  // only so the data accurately models how Syracuse Greek life is
  // actually organized.
  organizationType: "RSO" | "Greek Governing Council" | "Greek Chapter";
  affiliatedCouncil?: string; // only set when organizationType is "Greek Chapter"
  audienceTags: string[];
  topicTags: string[];
  sourceUrl: string;
  sourceName: string;
  verifiedDate: string; // ISO date this record was last checked against sourceUrl
}

export const ORGANIZATIONS: SampleOrganization[] = [
  {
    id: "cuse-baja",
    name: "'Cuse Baja",
    mission:
      "Designs, builds, and tests off-road vehicles, then competes against teams from other universities.",
    category: "Recreation & Engineering",
    organizationType: "RSO",
    audienceTags: ["engineering students", "all students"],
    topicTags: [
      "engineering",
      "off-road vehicles",
      "design",
      "competition",
      "racing",
    ],
    sourceUrl:
      "https://news.syr.edu/2025/09/03/from-beekeeping-to-off-road-racing-find-your-people-among-the-many-recognized-student-organizations/",
    sourceName: "Syracuse University News",
    verifiedDate: "2026-12-10",
  },
  {
    id: "food-recovery-network",
    name: "Food Recovery Network at ESF and Syracuse University",
    mission:
      "Collects unserved dining hall food and delivers it to people in need, helping combat hunger in the Syracuse community.",
    category: "Community Service",
    organizationType: "RSO",
    audienceTags: ["all students"],
    topicTags: [
      "food recovery",
      "hunger relief",
      "community service",
      "sustainability",
      "volunteering",
    ],
    sourceUrl:
      "https://news.syr.edu/2025/09/03/from-beekeeping-to-off-road-racing-find-your-people-among-the-many-recognized-student-organizations/",
    sourceName: "Syracuse University News",
    verifiedDate: "2026-12-10",
  },
  {
    id: "campus-cursive",
    name: "Campus Cursive at Syracuse",
    mission:
      "Spreads kindness by distributing bundles of supportive handwritten letters during select times each semester, including finals.",
    category: "Community Service & Wellness",
    organizationType: "RSO",
    audienceTags: ["all students"],
    topicTags: [
      "kindness",
      "wellness",
      "mental health",
      "community service",
      "letters",
    ],
    sourceUrl:
      "https://news.syr.edu/2025/09/03/from-beekeeping-to-off-road-racing-find-your-people-among-the-many-recognized-student-organizations/",
    sourceName: "Syracuse University News",
    verifiedDate: "2026-12-10",
  },
  {
    id: "bee-club",
    name: "Bee Club",
    mission: "For students interested in learning more about beekeeping.",
    category: "Recreation & Hobby",
    organizationType: "RSO",
    audienceTags: ["all students"],
    topicTags: ["beekeeping", "nature", "sustainability", "hobby"],
    sourceUrl:
      "https://news.syr.edu/2025/09/03/from-beekeeping-to-off-road-racing-find-your-people-among-the-many-recognized-student-organizations/",
    sourceName: "Syracuse University News",
    verifiedDate: "2026-12-10",
  },
  {
    id: "fragrance-club",
    name: "Fragrance Club",
    mission: "For students interested in perfumes and colognes.",
    category: "Recreation & Hobby",
    organizationType: "RSO",
    audienceTags: ["all students"],
    topicTags: ["fragrance", "perfume", "hobby", "creative"],
    sourceUrl:
      "https://news.syr.edu/2025/09/03/from-beekeeping-to-off-road-racing-find-your-people-among-the-many-recognized-student-organizations/",
    sourceName: "Syracuse University News",
    verifiedDate: "2026-12-10",
  },
  {
    id: "orange-remote-control-association",
    name: "Orange Remote Control Association",
    mission: "For students interested in remote controlled cars, drones, and planes.",
    category: "Recreation & Hobby",
    organizationType: "RSO",
    audienceTags: ["all students"],
    topicTags: [
      "remote control",
      "drones",
      "engineering",
      "technology",
      "hobby",
    ],
    sourceUrl:
      "https://news.syr.edu/2025/09/03/from-beekeeping-to-off-road-racing-find-your-people-among-the-many-recognized-student-organizations/",
    sourceName: "Syracuse University News",
    verifiedDate: "2026-12-10",
  },
  {
    id: "service-dogs-at-syracuse",
    name: "Service Dogs at Syracuse",
    mission: "Trains and raises service dogs to support people with disabilities.",
    category: "Community Service",
    organizationType: "RSO",
    audienceTags: ["all students"],
    topicTags: [
      "service dogs",
      "disability support",
      "community service",
      "animals",
      "training",
    ],
    sourceUrl:
      "https://news.syr.edu/2025/09/03/from-beekeeping-to-off-road-racing-find-your-people-among-the-many-recognized-student-organizations/",
    sourceName: "Syracuse University News",
    verifiedDate: "2026-12-10",
  },
  {
    id: "syrvivor",
    name: "Syrvivor",
    mission: "A club dedicated to the CBS reality show 'Survivor.'",
    category: "Recreation & Hobby",
    organizationType: "RSO",
    audienceTags: ["all students"],
    topicTags: ["survivor", "reality tv", "games", "social", "strategy"],
    sourceUrl:
      "https://news.syr.edu/2025/09/03/from-beekeeping-to-off-road-racing-find-your-people-among-the-many-recognized-student-organizations/",
    sourceName: "Syracuse University News",
    verifiedDate: "2026-12-10",
  },
  {
    id: "ottos-army",
    name: "Otto's Army",
    mission:
      "The student group that transforms the JMA Wireless Dome into the Loud House by cheering on Syracuse Athletics.",
    category: "Campus Spirit & Athletics",
    organizationType: "RSO",
    audienceTags: ["all students"],
    topicTags: ["athletics", "school spirit", "football", "community", "social"],
    sourceUrl:
      "https://news.syr.edu/2025/09/03/from-beekeeping-to-off-road-racing-find-your-people-among-the-many-recognized-student-organizations/",
    sourceName: "Syracuse University News",
    verifiedDate: "2026-12-10",
  },
  {
    id: "united-ai",
    name: "United AI",
    mission:
      "Brings together students across majors to explore artificial intelligence and build AI literacy, running project cycles with funding, AI tools, and mentorship.",
    category: "Technology & Academic",
    organizationType: "RSO",
    audienceTags: ["all students", "students interested in technology"],
    topicTags: [
      "artificial intelligence",
      "ai",
      "technology",
      "mentorship",
      "innovation",
    ],
    sourceUrl:
      "https://news.syr.edu/2026/04/02/students-unite-around-ai-by-bringing-diverse-voices-to-technologys-future/",
    sourceName: "Syracuse University News",
    verifiedDate: "2026-12-10",
  },
  {
    id: "women-in-sports-club",
    name: "Women in Sports Club (WISC)",
    mission:
      "Connects students with the sport industry through mentorship and professional development, as Syracuse's first official collegiate chapter of Women Leaders in Sports.",
    category: "Professional Development & Sports",
    organizationType: "RSO",
    audienceTags: ["students in sport management", "all students"],
    topicTags: [
      "sports",
      "professional development",
      "mentorship",
      "networking",
      "sport industry",
    ],
    sourceUrl:
      "https://news.syr.edu/2026/10/16/women-in-sports-club-announces-historic-partnership/",
    sourceName: "Syracuse University News",
    verifiedDate: "2026-12-10",
  },
  {
    id: "orangeseeds",
    name: "OrangeSeeds",
    mission:
      "A first-year leadership and civic engagement program building community through workshops, guest speakers, and community engagement.",
    category: "Leadership & Community Service",
    organizationType: "RSO",
    audienceTags: ["first-year students", "transfer students"],
    topicTags: [
      "leadership",
      "civic engagement",
      "community service",
      "mentorship",
      "first-year experience",
    ],
    sourceUrl: "https://experience.syracuse.edu/new-students/be-involved/orangeseeds/",
    sourceName: "Syracuse University New Student Programs",
    verifiedDate: "2026-12-10",
  },
  {
    id: "psychology-club",
    name: "Psychology Club",
    mission:
      "Brings psychology students together for social events and study sessions throughout the semester.",
    category: "Academic & Social",
    organizationType: "RSO",
    audienceTags: ["psychology students", "all students"],
    topicTags: ["psychology", "academic", "social", "study groups", "wellness"],
    sourceUrl: "https://events.syracuse.edu/event/winter-holidays-event",
    sourceName: "Syracuse University Events Calendar",
    verifiedDate: "2026-12-10",
  },
  {
    id: "student-government-association",
    name: "Student Government Association (SGA)",
    // NOTE: narrowed deliberately. A search for an official SGA mission
    // page (sga.syr.edu, experience.syracuse.edu, syracuse.edu) turned up
    // no reachable, defensible source as of 2026-12-10 (DNS failure / 404s
    // — see research notes). The only thing our cited source actually
    // shows is SGA running a named wellness programming event, so that is
    // all the mission claims — do not broaden this without a real source.
    mission:
      "Syracuse University's student government organization; publicly confirmed as running a recurring student wellness drop-in program.",
    category: "Campus Governance",
    organizationType: "RSO",
    audienceTags: ["all students"],
    topicTags: [
      "student government",
      "wellness",
      "advocacy",
      "campus life",
      "leadership",
    ],
    sourceUrl: "https://experience.syracuse.edu/the-peel/whats-happening-this-week/",
    sourceName: "Syracuse University \"The Peel\" weekly roundup",
    verifiedDate: "2026-12-10",
  },
  {
    id: "interfraternity-council",
    name: "Interfraternity Council (IFC)",
    mission:
      "Governs Syracuse's 18 IFC fraternity chapters as part of the North American Interfraternity Conference, with power resting in a House of Delegates representing each chapter.",
    category: "Greek Life Governance — IFC",
    organizationType: "Greek Governing Council",
    audienceTags: ["all students", "students interested in Greek life"],
    topicTags: ["greek life", "fraternity", "recruitment", "governance", "community"],
    sourceUrl:
      "https://experience.syracuse.edu/student-engagement/greek-life/councils-and-chapters/interfraternity-council/",
    sourceName: "Syracuse University Greek Life (official council page)",
    verifiedDate: "2026-12-10",
  },
  {
    id: "panhellenic-council",
    name: "Panhellenic Council",
    mission:
      "Governs Syracuse's 13 Panhellenic sorority chapters as part of the National Panhellenic Conference, an umbrella of autonomous member sororities.",
    category: "Greek Life Governance — Panhellenic",
    organizationType: "Greek Governing Council",
    audienceTags: ["all students", "students interested in Greek life"],
    topicTags: ["greek life", "sorority", "recruitment", "governance", "community"],
    sourceUrl:
      "https://experience.syracuse.edu/student-engagement/greek-life/councils-and-chapters/panhellenic-council/",
    sourceName: "Syracuse University Greek Life (official council page)",
    verifiedDate: "2026-12-10",
  },
  {
    id: "alpha-kappa-alpha",
    name: "Alpha Kappa Alpha Sorority, Inc.",
    mission:
      "A historically Black sorority and NPHC chapter at Syracuse, guided by the principles of sisterhood, scholarship, and service to all humankind.",
    category: "Greek Life — NPHC Chapter",
    organizationType: "Greek Chapter",
    affiliatedCouncil: "National Pan-Hellenic Council (NPHC)",
    audienceTags: ["students interested in Greek life", "all students"],
    topicTags: [
      "sisterhood",
      "scholarship",
      "service",
      "community service",
      "academic",
    ],
    sourceUrl:
      "https://experience.syracuse.edu/student-engagement/greek-life/councils-and-chapters/national-pan-hellenic-council/",
    sourceName: "Syracuse University Greek Life — National Pan-Hellenic Council (official page)",
    verifiedDate: "2026-12-10",
  },
  {
    id: "zeta-phi-beta",
    name: "Zeta Phi Beta Sorority, Inc.",
    mission:
      "A historically Black sorority and NPHC chapter at Syracuse, engaged in civic and cultural endeavors with a vision that includes professional development opportunities.",
    category: "Greek Life — NPHC Chapter",
    organizationType: "Greek Chapter",
    affiliatedCouncil: "National Pan-Hellenic Council (NPHC)",
    audienceTags: ["students interested in Greek life", "all students"],
    topicTags: [
      "civic engagement",
      "culture",
      "professional development",
      "sisterhood",
      "community",
    ],
    sourceUrl:
      "https://experience.syracuse.edu/student-engagement/greek-life/councils-and-chapters/national-pan-hellenic-council/",
    sourceName: "Syracuse University Greek Life — National Pan-Hellenic Council (official page)",
    verifiedDate: "2026-12-10",
  },
  {
    id: "lambda-theta-alpha",
    name: "Lambda Theta Alpha Sorority",
    mission:
      "A Latin sorority and NALFO chapter at Syracuse, whose vision is to enrich marginalized communities by dedicating time to activism, fundraising, and volunteering.",
    category: "Greek Life — NALFO Chapter",
    organizationType: "Greek Chapter",
    affiliatedCouncil: "National Association of Latino Fraternal Organizations (NALFO)",
    audienceTags: ["students interested in Greek life", "all students"],
    topicTags: [
      "activism",
      "fundraising",
      "volunteering",
      "cultural",
      "community service",
      "latino culture",
    ],
    sourceUrl:
      "https://experience.syracuse.edu/student-engagement/greek-life/councils-and-chapters/national-association-of-latino-fraternal-organizations/",
    sourceName:
      "Syracuse University Greek Life — National Association of Latino Fraternal Organizations (official page)",
    verifiedDate: "2026-12-10",
  },
  {
    id: "alpha-kappa-delta-phi",
    name: "alpha Kappa Delta Phi Sorority",
    mission:
      "An Asian-interest sorority and MGC chapter at Syracuse that strengthens communities through service, scholarship, and Asian-Awareness.",
    category: "Greek Life — MGC Chapter",
    organizationType: "Greek Chapter",
    affiliatedCouncil: "Multicultural Greek Council (MGC)",
    audienceTags: ["students interested in Greek life", "all students"],
    topicTags: [
      "service",
      "scholarship",
      "asian culture",
      "cultural awareness",
      "sisterhood",
    ],
    sourceUrl:
      "https://experience.syracuse.edu/student-engagement/greek-life/councils-and-chapters/multicultural-greek-council/",
    sourceName: "Syracuse University Greek Life — Multicultural Greek Council (official page)",
    verifiedDate: "2026-12-10",
  },
];
