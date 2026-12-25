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
export type SkillSymbol = "code" | "stream" | "workflow" | "database" | "pulse" | "cloud" | "quality" | "governance";
export type Skill = { label: string; url: string } & (
  | { logo: string; symbol?: never }
  | { symbol: SkillSymbol; logo?: never }
);
export interface SkillSection { heading: string; symbol: SkillSymbol; items: Skill[]; }
