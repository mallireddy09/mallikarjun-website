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

test.each([Date.UTC(2024, 1, 26), Date.UTC(2025, 11, 29)])("employment gaps match a calendar-day oracle regardless of role order", epoch => {
  const calendar = Array.from({ length: 7 }, (_, offset) => new Date(epoch + offset * 86_400_000));
  const formatDay = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
  const roles = calendar.flatMap((_, start) => [
    ...calendar.slice(start).map((__, offset) => ({ start, end: start + offset })),
    { start, end: null },
  ]);
  const iso = (day: number) => calendar[day].toISOString().slice(0, 10);

  for (const [index, first] of roles.entries()) {
    for (const [otherIndex, second] of roles.entries()) {
      const third = roles[(index + otherIndex) % roles.length];
      const selected = [first, second, third] as const;
      const periods = selected.map(({ start, end }) => ({ start: iso(start), end: end === null ? null : iso(end) }));
      const firstDay = Math.min(...selected.map(role => role.start));
      const lastDay = Math.max(...selected.map(role => role.end ?? calendar.length - 1));
      const missing: number[][] = [];
      for (let day = firstDay; day <= lastDay; day++) {
        if (selected.some(role => role.start <= day && (role.end === null || day <= role.end))) continue;
        const previous = missing.at(-1);
        if (previous?.at(-1) === day - 1) previous.push(day);
        else missing.push([day]);
      }
      const expected = missing.map(days => {
        const start = formatDay.format(calendar[days[0]]);
        return days.length === 1 ? start : `${start} – ${formatDay.format(calendar[days[days.length - 1]])}`;
      });
      const summary = summarizeEmploymentPeriods([periods[0], periods[1], periods[2]]);
      expect(summary.gaps).toEqual(expected);
      expect(summary.current).toBe(selected.some(role => role.end === null));
      expect(summarizeEmploymentPeriods([periods[2], periods[0], periods[1], periods[0]])).toEqual(summary);
    }
  }
});

test.each([
  { start: "2026-02-30", end: "2026-03-07" },
  { start: "2026-03-08", end: "2026-03-07" },
])("invalid or reversed employment dates cannot produce a summary", period => {
  expect(() => summarizeEmploymentPeriods([period])).toThrow(RangeError);
  expect(() => formatExactEmploymentPeriod(period)).toThrow(RangeError);
});
