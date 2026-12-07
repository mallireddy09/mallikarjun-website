import { formatExactEmploymentPeriod, summarizeEmploymentPeriods, type EmploymentPeriod } from "../helper/employmentDates";
import type { Company, TimelineDetail, TimelineGroup } from "../types/portfolio";
import { companies } from "./profile";

const { nvidia, homeDepot, microsoft, buffalo, nineleaps, uber, gitam } = companies;

interface EmploymentRole extends EmploymentPeriod { title: string; text?: string; }

const employment: readonly { organization: Company; roles: readonly [EmploymentRole, ...EmploymentRole[]]; hideBreakNote?: boolean }[] = [
  {
    organization: nvidia,
    roles: [{ start: "2026-06-08", end: null, title: "Data Engineer" }],
  },
  {
    organization: homeDepot,
    roles: [{ start: "2026-05-04", end: "2026-06-05", title: "Data Engineer", text: "Consultant via Insight Global, LLC" }],
  },
  {
    organization: microsoft,
    hideBreakNote: true,
    roles: [
      { start: "2026-04-08", end: "2026-04-23", title: "Data Engineer II", text: "Consultant via Randstad Digital LLC" },
      { start: "2026-01-02", end: "2026-04-07", title: "Data Engineer", text: "Consultant via IGATE Solutions LLC" },
      { start: "2025-03-03", end: "2025-12-31", title: "Machine Learning Engineer Intern", text: "Consultant via Y STEM and Chess Inc" },
    ],
  },
  {
    organization: buffalo,
    roles: [
      { start: "2024-08-26", end: "2025-01-15", title: "Data Engineer", text: "Student Assistant State Employee" },
      { start: "2023-10-07", end: "2024-02-23", title: "Data Engineer", text: "Student Assistant (Campus Dining & Shops)" },
    ],
  },
  {
    organization: uber,
    roles: [{ start: "2022-08-17", end: "2023-04-03", title: "Data Engineer (Member of Technical Staff II)", text: "Consultant via Nineleaps" }],
  },
  {
    organization: nineleaps,
    roles: [{ start: "2022-01-17", end: "2022-08-16", title: "Graduate Engineering Intern", text: "Client: Tim Hortons" }],
  },
];

function toTimelineDetail(role: EmploymentRole): TimelineDetail {
  return { title: role.title, text: role.text, period: formatExactEmploymentPeriod(role) };
}

const experience = employment.map<TimelineGroup>(({ organization, roles, hideBreakNote }) => {
  const { period, gaps, current } = summarizeEmploymentPeriods(roles);
  const [first, ...rest] = roles;
  return {
    organization,
    period,
    employment: { breakNotes: hideBreakNote ? [] : gaps, current },
    details: [toTimelineDetail(first), ...rest.map(toTimelineDetail)],
  };
});

export const education: readonly TimelineGroup[] = [
  {
    organization: buffalo,
    details: [{ period: "Aug 2023 – Jan 2025", title: "Master of Science in Data Science", text: "GPA 3.86/4.0" }],
  },
  {
    organization: gitam,
    details: [{ period: "Jun 2018 – Apr 2022", title: "Bachelor of Technology in Computer Science and Engineering", text: "GPA 3.6/4.0" }],
  },
];

export default experience;
