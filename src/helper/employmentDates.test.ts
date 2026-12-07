import { formatExactEmploymentPeriod, summarizeEmploymentPeriods } from "./employmentDates";

test("an ongoing role keeps its original start day and displays Present", () => {
  const role = { start: "2026-06-08", end: null };
  expect(formatExactEmploymentPeriod(role)).toBe("Jun 8, 2026 – Present");
  expect(summarizeEmploymentPeriods([role])).toEqual({
    period: "Jun 2026 – Present", gaps: [], current: true,
  });
});

test("overlapping and adjacent roles form one period even when listed out of order", () => {
  expect(summarizeEmploymentPeriods([
    { start: "2025-02-01", end: "2025-02-15" },
    { start: "2025-01-01", end: "2025-01-31" },
    { start: "2025-01-04", end: "2025-01-20" },
  ])).toEqual({ period: "Jan 2025 – Feb 2025", gaps: [], current: false });
});

test("a one-day break is preserved across adjacent calendar years", () => {
  expect(summarizeEmploymentPeriods([
    { start: "2026-01-02", end: "2026-04-07" },
    { start: "2025-03-03", end: "2025-12-31" },
    { start: "2026-04-08", end: "2026-04-23" },
  ])).toEqual({ period: "Mar 2025 – Apr 2026", gaps: ["Jan 1, 2026"], current: false });
});

test("a longer break in a leap year reports only uncovered dates", () => {
  expect(summarizeEmploymentPeriods([
    { start: "2024-08-26", end: "2025-01-15" },
    { start: "2023-10-07", end: "2024-02-23" },
  ])).toEqual({ period: "Oct 2023 – Jan 2025", gaps: ["Feb 24, 2024 – Aug 25, 2024"], current: false });
});

test("a range within one month does not repeat the month in its summary", () => {
  const role = { start: "2026-04-08", end: "2026-04-23" };
  expect(summarizeEmploymentPeriods([role]).period).toBe("Apr 2026");
  expect(formatExactEmploymentPeriod(role)).toBe("Apr 8, 2026 – Apr 23, 2026");
});

test.each([
  { start: "2026-02-30", end: "2026-03-07" },
  { start: "2026-03-08", end: "2026-03-07" },
])("invalid or reversed employment dates cannot produce a summary", period => {
  expect(() => summarizeEmploymentPeriods([period])).toThrow(RangeError);
  expect(() => formatExactEmploymentPeriod(period)).toThrow(RangeError);
});
