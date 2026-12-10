import {
  academicYearStart,
  formatIsoDateLong,
  getEventTimingStatus,
  getTodayIsoDate,
  isSameAcademicYear,
  isValidCalendarDate,
  parseTimeframe,
} from "../date-utils";

describe("getTodayIsoDate (timezone safety)", () => {
  it("accepts an injected `now` so tests never depend on the real current date", () => {
    expect(getTodayIsoDate(new Date("2026-06-15T12:00:00Z"))).toBe("2026-06-15");
  });

  it("uses America/New_York, not UTC or the test runner's local timezone", () => {
    // 2026-01-01T03:00:00Z is 2025-12-31 10:00 PM Eastern (EST, UTC-5) — a
    // naive UTC read would incorrectly say "2026-01-01".
    expect(getTodayIsoDate(new Date("2026-01-01T03:00:00Z"))).toBe("2025-12-31");
  });

  it("correctly crosses a UTC day boundary the other direction too", () => {
    // 2026-06-01T02:00:00Z is 2026-05-31 10:00 PM Eastern (EDT, UTC-4).
    expect(getTodayIsoDate(new Date("2026-06-01T02:00:00Z"))).toBe("2026-05-31");
  });
});

describe("isValidCalendarDate", () => {
  it("accepts an ordinary valid date", () => {
    expect(isValidCalendarDate(2026, 12, 11)).toBe(true);
  });

  it("rejects day 30 in February", () => {
    expect(isValidCalendarDate(2026, 2, 30)).toBe(false);
  });

  it("accepts Feb 29 in a leap year", () => {
    expect(isValidCalendarDate(2024, 2, 29)).toBe(true);
  });

  it("rejects Feb 29 in a non-leap year", () => {
    expect(isValidCalendarDate(2025, 2, 29)).toBe(false);
  });

  it("accepts Feb 29 in a leap century year (2000)", () => {
    expect(isValidCalendarDate(2000, 2, 29)).toBe(true);
  });

  it("rejects Feb 29 in a non-leap century year (2100)", () => {
    expect(isValidCalendarDate(2100, 2, 29)).toBe(false);
  });

  it("rejects month 13", () => {
    expect(isValidCalendarDate(2026, 13, 1)).toBe(false);
  });

  it("rejects day 0", () => {
    expect(isValidCalendarDate(2026, 1, 0)).toBe(false);
  });
});

describe("parseTimeframe", () => {
  it("returns 'empty' for a blank/undefined timeframe", () => {
    expect(parseTimeframe(undefined)).toEqual({ status: "empty" });
    expect(parseTimeframe("   ")).toEqual({ status: "empty" });
  });

  it("parses an ISO date", () => {
    expect(parseTimeframe("2026-12-11")).toEqual({
      status: "parsed",
      isoDate: "2026-12-11",
    });
  });

  it("parses a US slash date", () => {
    expect(parseTimeframe("12/11/2026")).toEqual({
      status: "parsed",
      isoDate: "2026-12-11",
    });
  });

  it("parses a written date with a full month name", () => {
    expect(parseTimeframe("December 11, 2026")).toEqual({
      status: "parsed",
      isoDate: "2026-12-11",
    });
  });

  it("parses a written date with an abbreviated month and no comma", () => {
    expect(parseTimeframe("Dec 11 2026")).toEqual({
      status: "parsed",
      isoDate: "2026-12-11",
    });
  });

  it("treats a vague timeframe as unrecognized rather than guessing", () => {
    expect(parseTimeframe("sometime next spring")).toEqual({
      status: "unrecognized",
    });
  });

  it("treats a year-less date as unrecognized rather than assuming a year", () => {
    expect(parseTimeframe("December 11")).toEqual({ status: "unrecognized" });
  });

  it("treats a recognizable but impossible date as invalid, not unrecognized", () => {
    expect(parseTimeframe("February 30, 2026")).toEqual({ status: "invalid" });
  });

  it("treats an invalid ISO-shaped date as invalid", () => {
    expect(parseTimeframe("2026-13-01")).toEqual({ status: "invalid" });
  });
});

describe("academicYearStart / isSameAcademicYear (FR-14: Aug 1-Jul 31)", () => {
  it("a date in August starts a new academic year", () => {
    expect(academicYearStart("2026-08-01")).toBe(2026);
  });

  it("a date in July belongs to the academic year that started the previous August", () => {
    expect(academicYearStart("2027-07-31")).toBe(2026);
  });

  it("July 31 and August 1 of the same calendar year are in different academic years", () => {
    expect(isSameAcademicYear("2026-07-31", "2026-08-01")).toBe(false);
  });

  it("December of one calendar year and February of the next are in the same academic year", () => {
    expect(isSameAcademicYear("2026-12-11", "2027-02-01")).toBe(true);
  });

  it("the same calendar date is trivially in the same academic year", () => {
    expect(isSameAcademicYear("2026-12-11", "2026-12-11")).toBe(true);
  });
});

describe("getEventTimingStatus", () => {
  const today = "2026-12-10";

  it("a date before today is past", () => {
    expect(getEventTimingStatus("2026-12-01", today)).toBe("past");
  });

  it("a date after today is upcoming", () => {
    expect(getEventTimingStatus("2026-12-11", today)).toBe("upcoming");
  });

  it("today's own date is 'today', not past or upcoming", () => {
    expect(getEventTimingStatus("2026-12-10", today)).toBe("today");
  });

  it("a missing date is unknown, never guessed as past or upcoming", () => {
    expect(getEventTimingStatus(undefined, today)).toBe("unknown");
  });
});

describe("formatIsoDateLong", () => {
  it("formats without constructing a Date object (no timezone shift possible)", () => {
    expect(formatIsoDateLong("2026-12-11")).toBe("December 11, 2026");
  });
});
