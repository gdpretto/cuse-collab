// Date handling for CuseCollab's event timing features (Stage 3,
// 2026-12-11). Two deliberate design choices run through this whole file:
//
// 1. "Today" is always computed fresh, in America/New_York (Syracuse's
//    timezone), via `Intl.DateTimeFormat` — never the server/test runner's
//    ambient timezone, and never cached/hardcoded. `getTodayIsoDate`
//    accepts an optional `now: Date` override specifically so tests (and
//    only tests) can pin "today" without the suite becoming flaky as real
//    time passes — production code never passes this argument.
// 2. Once a calendar date is known as a "YYYY-MM-DD" string, every other
//    operation here (validity, academic year, same-day comparison) is
//    plain string/integer arithmetic — no `Date` object is constructed or
//    compared. This is what makes the rest of this module immune to
//    timezone shifting: there is no timezone-dependent code path left to
//    get wrong.

const EASTERN_TIME_ZONE = "America/New_York";

// en-CA conveniently formats as YYYY-MM-DD.
const TODAY_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  timeZone: EASTERN_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function getTodayIsoDate(now: Date = new Date()): string {
  return TODAY_FORMATTER.format(now);
}

const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function daysInMonth(year: number, month: number): number {
  return month === 2 && isLeapYear(year) ? 29 : DAYS_IN_MONTH[month - 1];
}

export function isValidCalendarDate(
  year: number,
  month: number,
  day: number
): boolean {
  return (
    Number.isInteger(year) &&
    Number.isInteger(month) &&
    Number.isInteger(day) &&
    month >= 1 &&
    month <= 12 &&
    day >= 1 &&
    day <= daysInMonth(year, month)
  );
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function toIsoDate(year: number, month: number, day: number): string {
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

const MONTH_NAMES: Record<string, number> = {
  january: 1,
  jan: 1,
  february: 2,
  feb: 2,
  march: 3,
  mar: 3,
  april: 4,
  apr: 4,
  may: 5,
  june: 6,
  jun: 6,
  july: 7,
  jul: 7,
  august: 8,
  aug: 8,
  september: 9,
  sep: 9,
  sept: 9,
  october: 10,
  oct: 10,
  november: 11,
  nov: 11,
  december: 12,
  dec: 12,
};

export type TimeframeParseResult =
  | { status: "empty" }
  | { status: "parsed"; isoDate: string }
  | { status: "invalid" }
  | { status: "unrecognized" };

// Deliberately narrow and explicit: only recognizes formats that state a
// 4-digit year outright (ISO, US slash, or a written month name). A
// timeframe like "December" or "next spring" has no unambiguous year and
// is correctly left unrecognized rather than guessed — consistent with
// this project's standing rule to leave a fact out rather than guess it.
export function parseTimeframe(
  timeframe: string | undefined
): TimeframeParseResult {
  const trimmed = timeframe?.trim();
  if (!trimmed) {
    return { status: "empty" };
  }

  const isoMatch = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    return finalizeParsedDate(Number(y), Number(m), Number(d));
  }

  const slashMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (slashMatch) {
    const [, m, d, y] = slashMatch;
    return finalizeParsedDate(Number(y), Number(m), Number(d));
  }

  const writtenMatch = trimmed.match(
    /^([A-Za-z]+)\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})$/
  );
  if (writtenMatch) {
    const [, monthName, d, y] = writtenMatch;
    const month = MONTH_NAMES[monthName.toLowerCase()];
    if (!month) {
      return { status: "unrecognized" };
    }
    return finalizeParsedDate(Number(y), month, Number(d));
  }

  return { status: "unrecognized" };
}

function finalizeParsedDate(
  year: number,
  month: number,
  day: number
): TimeframeParseResult {
  if (!isValidCalendarDate(year, month, day)) {
    return { status: "invalid" };
  }
  return { status: "parsed", isoDate: toIsoDate(year, month, day) };
}

// The MVP academic year runs August 1 through July 31 (CLAUDE.md "Event
// and Date Rules", docs/02-prd.md FR-14). Returns the calendar year the
// academic year *starts* in, so two dates are in the same academic year
// exactly when this returns the same value for both.
export function academicYearStart(isoDate: string): number {
  const year = Number(isoDate.slice(0, 4));
  const month = Number(isoDate.slice(5, 7));
  return month >= 8 ? year : year - 1;
}

export function isSameAcademicYear(a: string, b: string): boolean {
  return academicYearStart(a) === academicYearStart(b);
}

export type EventTimingStatus = "past" | "today" | "upcoming" | "unknown";

export function getEventTimingStatus(
  eventDate: string | undefined,
  todayIsoDate: string
): EventTimingStatus {
  if (!eventDate) {
    return "unknown";
  }
  if (eventDate < todayIsoDate) {
    return "past";
  }
  if (eventDate > todayIsoDate) {
    return "upcoming";
  }
  return "today";
}

const MONTH_DISPLAY_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

// Formats a "YYYY-MM-DD" string for display without ever constructing a
// `Date` object, so this can't be shifted by a timezone either.
export function formatIsoDateLong(isoDate: string): string {
  const year = Number(isoDate.slice(0, 4));
  const month = Number(isoDate.slice(5, 7));
  const day = Number(isoDate.slice(8, 10));
  return `${MONTH_DISPLAY_NAMES[month - 1]} ${day}, ${year}`;
}
