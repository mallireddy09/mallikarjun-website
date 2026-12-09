import { formatEmploymentPeriod, periodRecency } from "./employmentDates";

test("an open-ended role displays its start month and Present", () => {
  expect(formatEmploymentPeriod({ start: "2026-06", end: null })).toBe("June 2026 – Present");
});

test("a finished role uses month and year at both ends", () => {
  expect(formatEmploymentPeriod({ start: "2025-03", end: "2025-12" })).toBe("March 2025 – December 2025");
  expect(formatEmploymentPeriod({ start: "2022-08", end: "2023-04" })).toBe("August 2022 – April 2023");
});

test("a role that starts and ends in the same month shows that month once", () => {
  expect(formatEmploymentPeriod({ start: "2026-04", end: "2026-04" })).toBe("April 2026");
});

test.each([
  { start: "2026-13", end: "2026-12" },
  { start: "2026-00", end: null },
  { start: "2026-03-08", end: null },
  { start: "26-03", end: null },
  { start: "2026-03", end: "2026-02" },
])("invalid, day-precision, or reversed periods are rejected: %o", period => {
  expect(() => formatEmploymentPeriod(period)).toThrow(RangeError);
});

test("recency puts open-ended roles first, then later end months, then later starts", () => {
  const periods = [
    { start: "2024-01", end: "2024-06" },
    { start: "2025-01", end: null },
    { start: "2024-03", end: "2024-06" },
    { start: "2023-01", end: "2025-02" },
  ];
  const compare = (a: typeof periods[number], b: typeof periods[number]) => {
    const [aEnd, aStart] = periodRecency(a), [bEnd, bStart] = periodRecency(b);
    return bEnd - aEnd || bStart - aStart;
  };
  expect([...periods].sort(compare)).toEqual([periods[1], periods[3], periods[2], periods[0]]);
});
