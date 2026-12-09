/** Month-precision period; `end: null` marks an open-ended source record, shown as "Present". */
export interface EmploymentPeriod { start: string; end: string | null; }

const monthYear = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

function parseMonth(value: string) {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(value);
  if (!match) throw new RangeError(`Invalid employment month: ${value}`);
  return Date.UTC(Number(match[1]), Number(match[2]) - 1, 1);
}

export function formatEmploymentPeriod({ start, end }: EmploymentPeriod) {
  const first = parseMonth(start);
  const last = end === null ? Infinity : parseMonth(end);
  if (last < first) throw new RangeError("Employment cannot end before it starts");
  const from = monthYear.format(first);
  if (last === Infinity) return `${from} – Present`;
  const to = monthYear.format(last);
  return from === to ? from : `${from} – ${to}`;
}

/** Sort key for reverse-chronological ordering; open-ended roles sort first. */
export function periodRecency({ start, end }: EmploymentPeriod) {
  return [end === null ? Infinity : parseMonth(end), parseMonth(start)] as const;
}
