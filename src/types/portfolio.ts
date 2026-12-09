export type Theme = "dark-theme" | "light-theme";
export interface ThemeProps { theme: Theme; }
export interface Company { name: string; url: string; logo: string; }
export interface TimelineFact { label: string; value: string; url?: string; }
export interface TimelineEntry {
  id: string;
  title: string;
  /** Decorative brand mark; the organizations themselves are named in `facts`. */
  logo?: string;
  facts: readonly TimelineFact[];
  period: string;
  current?: boolean;
  note?: string;
  highlights?: readonly string[];
}
export type ProjectPreviewData = { kind: "finance" } | { kind: "rocket"; image: string };
export interface Project {
  id: number; category: string; title: string; url: string; linkLabel: string; preview: ProjectPreviewData;
  /** Project provenance, e.g. course capstone or published app. */
  type: string;
  summary: string; stack: readonly string[]; flow?: readonly string[]; results: readonly string[];
}
export interface Skill { label: string; url: string; }
export interface SkillSection { heading: string; categories: { label: string; items: Skill[] }[]; }
