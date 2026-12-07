export interface EmploymentPeriod { start: string; end: string | null; }

const dayMs = 86_400_000;
const monthYear = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
const fullDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

function parseDay(value: string) {
  const day = Date.parse(value);
  if (!Number.isFinite(day) || new Date(day).toISOString().slice(0, 10) !== value) {
    throw new RangeError(`Invalid employment date: ${value}`);
  }
  return day;
}

function toBounds({ start, end }: EmploymentPeriod) {
  const first = parseDay(start);
  const last = end === null ? Infinity : parseDay(end);
  if (last < first) throw new RangeError("Employment cannot end before it starts");
  return { first, last };
}

function formatRange(first: number, last: number, formatter: Intl.DateTimeFormat) {
  const from = formatter.format(first);
  const to = last === Infinity ? "Present" : formatter.format(last);
  return from === to ? from : `${from} – ${to}`;
}

export function formatExactEmploymentPeriod(period: EmploymentPeriod) {
  const { first, last } = toBounds(period);
  return formatRange(first, last, fullDate);
}

export function summarizeEmploymentPeriods(periods: readonly [EmploymentPeriod, ...EmploymentPeriod[]]) {
  const ordered = periods.map(toBounds).sort((a, b) => a.first - b.first);
  const gaps: string[] = [];
  const first = ordered[0].first;
  let last = ordered[0].last;
  for (const next of ordered.slice(1)) {
    // Both endpoints are inclusive, so consecutive calendar days are continuous.
    if (next.first > last + dayMs) gaps.push(formatRange(last + dayMs, next.first - dayMs, fullDate));
    last = Math.max(last, next.last);
  }
  return { period: formatRange(first, last, monthYear), gaps, current: last === Infinity };
}
