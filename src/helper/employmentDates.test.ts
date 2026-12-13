import { formatEmploymentPeriod, summarizeEmploymentPeriods } from "./employmentDates";

test("an ongoing role displays the start month and Present", () => {
  const role = { start: "2026-06-08", end: null };
  expect(formatEmploymentPeriod(role)).toBe("Jun 2026 – Present");
  expect(summarizeEmploymentPeriods([role])).toEqual({
    period: "Jun 2026 – Present", gapsBefore: new Map(), current: true,
  });
});

test("overlapping and adjacent roles form one period even when listed out of order", () => {
  expect(summarizeEmploymentPeriods([
    { start: "2025-02-01", end: "2025-02-15" },
    { start: "2025-01-01", end: "2025-01-31" },
    { start: "2025-01-04", end: "2025-01-20" },
  ])).toEqual({ period: "Jan 2025 – Feb 2025", gapsBefore: new Map(), current: false });
});

test("a one-day break is preserved across adjacent calendar years", () => {
  expect(summarizeEmploymentPeriods([
    { start: "2026-01-02", end: "2026-04-07" },
    { start: "2025-03-03", end: "2025-12-31" },
    { start: "2026-04-08", end: "2026-04-23" },
  ])).toEqual({ period: "Mar 2025 – Apr 2026", gapsBefore: new Map([["2026-01-02", "Jan 2026"]]), current: false });
});

test("a longer break in a leap year shows the months containing the first and last uncovered days", () => {
  expect(summarizeEmploymentPeriods([
    { start: "2024-08-26", end: "2025-01-15" },
    { start: "2023-10-07", end: "2024-02-23" },
  ])).toEqual({
    period: "Oct 2023 – Jan 2025", gapsBefore: new Map([["2024-08-26", "Feb 2024 – Aug 2024"]]), current: false,
  });
});

test("a range within one month does not repeat the month in its summary", () => {
  const role = { start: "2026-04-08", end: "2026-04-23" };
  expect(summarizeEmploymentPeriods([role]).period).toBe("Apr 2026");
  expect(formatEmploymentPeriod(role)).toBe("Apr 2026");
});

test.each([Date.UTC(2024, 1, 26), Date.UTC(2025, 11, 29)])("employment gaps match a calendar-day oracle regardless of role order", epoch => {
  const calendar = Array.from({ length: 7 }, (_, offset) => new Date(epoch + offset * 86_400_000));
  const formatMonth = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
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
      const expected = new Map<string, string>();
      for (const days of missing) {
        const lastMissing = days[days.length - 1];
        const start = formatMonth.format(calendar[days[0]]);
        const end = formatMonth.format(calendar[lastMissing]);
        expected.set(iso(lastMissing + 1), start === end ? start : `${start} – ${end}`);
      }
      const summary = summarizeEmploymentPeriods([periods[0], periods[1], periods[2]]);
      expect(summary.gapsBefore).toEqual(expected);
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
  expect(() => formatEmploymentPeriod(period)).toThrow(RangeError);
});
