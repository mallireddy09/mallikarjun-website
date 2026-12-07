export type Theme = "dark-theme" | "light-theme";
export interface ThemeProps { theme: Theme; }
export interface Company { name: string; url: string; logo: string; }
export interface TimelineDetail { period: string; title: string; text?: string; }
export interface TimelineGroup {
  organization: Company;
  period?: string;
  details: readonly [TimelineDetail, ...TimelineDetail[]];
}
export interface GalleryItem { id: number; title: string; link: string; image?: string; by?: string; month?: string; date?: string; }
export interface Project { preview?: "finance" | "rocket"; id: number; category: string; image: string; title: string; github?: string; demo?: string; store?: string; }
export interface Skill { label: string; url: string; }
export interface SkillSection { heading: string; categories: { label: string; items: Skill[] }[]; }
