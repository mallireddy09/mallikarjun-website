import { publicAsset } from "../helper/publicAsset";
import type { Company } from "../types/portfolio";

export const companies = {
  nvidia: { name: "NVIDIA", url: "https://www.nvidia.com/", logo: publicAsset("/images/3d/nvidia-brand-render.webp") },
  homeDepot: { name: "The Home Depot", url: "https://www.homedepot.com/", logo: publicAsset("/images/3d/home-depot-brand-render.webp") },
  microsoft: { name: "Microsoft", url: "https://www.microsoft.com/", logo: publicAsset("/images/3d/microsoft-brand-render.webp") },
  buffalo: { name: "University at Buffalo", url: "https://www.buffalo.edu/", logo: publicAsset("/images/3d/buffalo-brand-render.webp") },
  nineleaps: { name: "Nineleaps", url: "https://www.nineleaps.com/", logo: publicAsset("/images/3d/nineleaps-brand-render.webp") },
  uber: { name: "Uber", url: "https://www.uber.com/", logo: publicAsset("/images/3d/uber-brand-render.webp") },
  gitam: { name: "GITAM University", url: "https://www.gitam.edu/", logo: publicAsset("images/3d/gitam-brand-clear.png") },
} satisfies Record<string, Company>;

export const PROFILE = {
  name: "Mallikarjun Reddy Reddy",
  email: "mallireddy0612@gmail.com",
  github: "https://github.com/mallireddy09",
  linkedin: "https://www.linkedin.com/in/mallireddy09/",
  twitter: "https://x.com/mallireddy09",
  resume: "/resume/",
};

export const HEADLINE = ["Data Engineer", "Distributed Systems", "Cloud Data Platforms", "Applied AI/ML"] as const;
export const HERO_SUMMARY = "Building reliable data pipelines, distributed processing systems, and observable cloud platforms that transform high-volume data into analytics and AI-ready products.";
/** Client and employer brands, labeled as organizations supported rather than employers. */
export const ORGANIZATIONS_SUPPORTED = [companies.nvidia, companies.microsoft, companies.homeDepot, companies.uber];

export const ABOUT_PARAGRAPHS = [
  "I’m a Data Engineer focused on the platforms behind analytics and machine learning: batch and streaming pipelines, cloud warehouses and lakehouses, and the quality checks and monitoring that keep them trustworthy in production.",
  "I’ve worked across enterprise and consulting environments, with work ranging from telemetry and observability platforms to enterprise warehouse modernization on Microsoft Fabric and supply chain analytics on BigQuery. I care as much about how a pipeline fails and recovers as about how fast it runs.",
  "My M.S. in Data Sciences & Applications from the University at Buffalo adds applied AI/ML depth to that foundation. I enjoy solving complex data problems through thoughtful architecture, automation, and performance tuning.",
];

export interface EngineeringPrinciple { title: string; text: string; concepts: readonly string[]; practice?: string; }

/** `practice` is set only where the published resume shows the principle applied. */
export const ENGINEERING_PRINCIPLES: readonly EngineeringPrinciple[] = [
  {
    title: "Trust Before Throughput", text: "Fast data means little if people can’t trust it.",
    concepts: ["Schema validation", "Data quality checks", "Reconciliation"],
    practice: "Automated schema validation, quality checks, and reconciliation on production BigQuery analytics pipelines.",
  },
  {
    title: "Design for the Bad Day", text: "Retries, failures, and unexpected inputs belong in the design, not the postmortem.",
    concepts: ["Idempotency", "Retries", "Backfills", "Failure recovery", "Dead-letter handling"],
  },
  {
    title: "Make the Invisible Visible", text: "A system should tell you what happened, where, and why.",
    concepts: ["Metrics", "Logging", "Tracing", "Monitoring", "Alerting"],
    practice: "Centralized logging, monitoring, and alerting for a Medallion architecture, and Grafana and Kibana alerting for Kubernetes services.",
  },
  {
    title: "Keep Complexity Behind the Interface", text: "The infrastructure can be sophisticated. Using it shouldn’t have to be.",
    concepts: ["Reusable components", "Configuration-driven pipelines", "Maintainable architecture"],
    practice: "A reusable Apache Hudi framework for incremental processing and SCD Type 1/2 management.",
  },
];
