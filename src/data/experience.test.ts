import { toTimelineGroup } from "./experience";
import { companies } from "./profile";

const organization = companies.buffalo;

test("a nested February role does not hide the May break before a June return", () => {
  const { details } = toTimelineGroup({ organization, roles: [
    { title: "Return", start: "2025-06-01", end: "2025-06-30" },
    { title: "Short assignment", start: "2025-02-01", end: "2025-02-28" },
    { title: "Long assignment", start: "2025-01-01", end: "2025-04-30" },
  ] });
  expect(details.map(role => role.breakAfter)).toEqual(["May 2025", undefined, undefined]);
});

test("an identical month label cannot add a break inside continuous coverage", () => {
  const { details } = toTimelineGroup({ organization, roles: [
    { title: "Return", start: "2025-05-25", end: null },
    { title: "Second shift", start: "2025-05-15", end: "2025-05-16" },
    { title: "First shift", start: "2025-05-04", end: "2025-05-05" },
    { title: "Long assignment", start: "2025-05-01", end: "2025-05-20" },
  ] });
  expect(details.map(role => role.breakAfter)).toEqual(["May 2025", undefined, undefined, undefined]);
});

test("roles starting on the same day share one break before the older assignment", () => {
  const { details } = toTimelineGroup({ organization, roles: [
    { title: "First", start: "2025-06-01", end: null },
    { title: "Second", start: "2025-06-01", end: "2025-06-30" },
    { title: "Older", start: "2025-04-01", end: "2025-04-30" },
  ] });
  expect(details.map(role => role.breakAfter)).toEqual([undefined, "May 2025", undefined]);
});
