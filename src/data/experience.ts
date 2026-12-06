import type { Company, TimelineEntry } from "../types/portfolio";
import { companies } from "./profile";

const { nvidia, homeDepot, microsoft, buffalo, nineleaps, uber, gitam } = companies;

export interface ExperienceRole {
  period: string;
  title: string;
  text?: string;
}

interface ExperienceGroup {
  company: Company;
  period?: string;
  roles: readonly [ExperienceRole, ...ExperienceRole[]];
}

const experience: readonly ExperienceGroup[] = [
  {
    company: nvidia,
    roles: [{ period: "Jun 8, 2026 - Present", title: "Data Engineer (Software Engineer – Data and Observability Platform)" }],
  },
  {
    company: homeDepot,
    roles: [{ period: "May 4, 2026 - Jun 5, 2026", title: "Data Engineer", text: "Consultant via Insight Global, LLC" }],
  },
  {
    company: microsoft,
    period: "Mar 3, 2025 - Apr 23, 2026",
    roles: [
      { period: "Apr 8, 2026 - Apr 23, 2026", title: "Data Engineer II", text: "Consultant via Randstad Digital LLC" },
      { period: "Jan 2, 2026 - Apr 7, 2026", title: "Data Engineer", text: "Consultant via IGATE Solutions LLC" },
      { period: "Mar 3, 2025 - Dec 31, 2025", title: "Machine Learning Engineer Intern", text: "Consultant via Y STEM and Chess Inc" },
    ],
  },
  {
    company: buffalo,
    period: "Oct 7, 2023 - Jan 15, 2025",
    roles: [
      { period: "Aug 26, 2024 - Jan 15, 2025", title: "Data Engineer", text: "Student Assistant State Employee" },
      { period: "Oct 7, 2023 - Feb 23, 2024", title: "Data Engineer", text: "Student Assistant (Campus Dining & Shops)" },
    ],
  },
  {
    company: uber,
    roles: [{ period: "Aug 17, 2022 - Apr 3, 2023", title: "Data Engineer (Member of Technical Staff II)", text: "Consultant via Nineleaps" }],
  },
  {
    company: nineleaps,
    roles: [{ period: "Jan 17, 2022 - Aug 16, 2022", title: "Graduate Engineering Intern", text: "Client: Tim Hortons" }],
  },
];

export const education: TimelineEntry[] = [
  { year: "August 2023 – January 2025", title: "Master of Science in Data Science", company: buffalo, text: "GPA: 3.86/4.0" },
  { year: "June 2018 – April 2022", title: "Bachelor of Technology in Computer Science and Engineering", company: gitam, text: "GPA: 3.6/4.0" },
];

export default experience;
