import { publicAsset } from "../helper/publicAsset";
import type { Company } from "../types/portfolio";

export const companies = {
  nvidia: { name: "NVIDIA", url: "https://www.nvidia.com/", logo: publicAsset("/images/3d/nvidia-brand-render.webp") },
  homeDepot: { name: "The Home Depot", url: "https://www.homedepot.com/", logo: publicAsset("/images/3d/home-depot-brand-render.webp") },
  microsoft: { name: "Microsoft", url: "https://www.microsoft.com/", logo: publicAsset("/images/3d/microsoft-brand-render.webp") },
  buffalo: { name: "University at Buffalo", url: "https://www.buffalo.edu/", logo: publicAsset("/images/3d/buffalo-brand-render.webp") },
  nineleaps: { name: "Nineleaps", url: "https://www.nineleaps.com/", logo: publicAsset("/images/3d/nineleaps-brand-render.webp") },
  uber: { name: "Uber", url: "https://www.uber.com/", logo: publicAsset("/images/3d/uber-brand-render.webp") },
  gitam: { name: "GITAM University", url: "https://www.gitam.edu/", logo: publicAsset("images/3d/gitam-brand-clear.webp") },
} satisfies Record<string, Company>;

export const PROFILE = {
  name: "Mallikarjun Reddy",
  email: "mallireddy0612@gmail.com",
  github: "https://github.com/mallireddy09",
  linkedin: "https://www.linkedin.com/in/mallireddy09/",
  twitter: "https://x.com/mallireddy09",
  resume: "/resume/",
};

export const RESUME_ICON = publicAsset("/images/3d/resume-clear-3d.webp");

export const SOCIAL_LINKS = [
  { key: "github", href: PROFILE.github, label: "GitHub", image: publicAsset("/images/3d/github-clear-3d.webp"), className: "icon i-github", preview: { kind: "github" as const, handle: "mallireddy09" } },
  { key: "linkedin", href: PROFILE.linkedin, label: "LinkedIn", image: publicAsset("/images/3d/linkedin-brand-3d.webp"), className: "icon i-linkedin", preview: { kind: "linkedin" as const, handle: "mallireddy09" } },
  { key: "twitter", href: PROFILE.twitter, label: "X (Twitter)", image: publicAsset("/images/3d/x-brand-3d.webp"), className: "icon", preview: { kind: "x" as const, handle: "@MalliReddy09" } },
] as const;

export const HERO_ROLE = "Data & AI Engineer";
export const HERO_SUMMARY = "I build streaming pipelines for analytics and machine learning at NVIDIA.";
export const PAST_IMPACT = [companies.nvidia, companies.microsoft, companies.homeDepot, companies.uber];

export const ABOUT_HEADING = "Building data infrastructure that runs without drama";
export const ABOUT_SUBTITLE = "High-scale streaming and ML-ready data platforms";

export const ABOUT_LEAD = [
  { text: "I design and optimize ", accent: false },
  { text: "high-throughput systems", accent: true },
  { text: " that turn chaotic distributed data into ", accent: false },
  { text: "trusted, production-ready infrastructure.", accent: true },
] as const;

export const ABOUT_PARAGRAPHS = [
  "I focus on self-healing stream processing, platform observability, and the unglamorous engineering discipline that keeps pipelines predictable when things go wrong.",
] as const;

export const ABOUT_CTA = { label: "View my work", href: "#projects" } as const;

export type EngineeringPrincipleIcon = "shield" | "resilience" | "pulse" | "interface";

export const ENGINEERING_PRINCIPLES_HEADING = "The engineer behind the pipelines";

export const ENGINEERING_PRINCIPLES: readonly {
  icon: EngineeringPrincipleIcon;
  title: string;
  text: string;
}[] = [
  {
    icon: "shield",
    title: "Trust before throughput",
    text: "Fast data means little if people can’t trust it.",
  },
  {
    icon: "resilience",
    title: "Design for the bad day",
    text: "Retries and failures belong in the design, not the postmortem.",
  },
  {
    icon: "pulse",
    title: "Make the invisible visible",
    text: "A system should tell you what happened, where, and why.",
  },
  {
    icon: "interface",
    title: "Keep complexity behind the interface",
    text: "Using the platform shouldn’t be hard.",
  },
];
