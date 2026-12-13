export type Theme = "dark-theme" | "light-theme";
export interface ThemeProps { theme: Theme; }
export interface Company { name: string; url: string; logo: string; }
export interface TimelineDetail { period: string; title: string; text?: string; breakAfter?: string; }
export interface TimelineGroup {
  organization: Company;
  period?: string;
  details: readonly [TimelineDetail, ...TimelineDetail[]];
  employment?: { current: boolean; schedule?: string; sharedRoleType?: string };
}
export type ProjectPreviewData = { kind: "finance" } | { kind: "rocket"; image: string };
export interface Project { id: number; category: string; title: string; url: string; preview: ProjectPreviewData; }
export interface Skill { label: string; url: string; }
export interface SkillSection { heading: string; categories: { label: string; items: Skill[] }[]; }
