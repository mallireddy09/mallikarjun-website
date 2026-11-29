import { publicAsset } from "../helper/publicAsset";
import type { Company } from "../types/portfolio";

export const companies = {
  nvidia: { name: "NVIDIA", url: "https://www.nvidia.com/", logo: publicAsset("/images/3d/nvidia-brand-render.webp") },
  homeDepot: { name: "The Home Depot", url: "https://www.homedepot.com/", logo: publicAsset("/images/3d/home-depot-brand-render.webp") },
  microsoft: { name: "Microsoft", url: "https://www.microsoft.com/", logo: publicAsset("/images/3d/microsoft-brand-render.webp") },
  buffalo: { name: "University at Buffalo", url: "https://www.buffalo.edu/", logo: publicAsset("/images/3d/buffalo-brand-render.webp") },
  buffaloDining: { name: "University at Buffalo Campus Dining & Shops", url: "https://www.buffalo.edu/campusliving/dining.html", logo: publicAsset("/images/3d/buffalo-brand-render.webp") },
  nineleaps: { name: "Nineleaps", url: "https://www.nineleaps.com/", logo: publicAsset("/images/3d/nineleaps-brand-render.webp") },
  uber: { name: "Uber", url: "https://www.uber.com/", logo: publicAsset("/images/3d/uber-brand-render.webp") },
  gitam: { name: "GITAM University", url: "https://www.gitam.edu/", logo: publicAsset("images/3d/gitam-brand-clear.png") },
} satisfies Record<string, Company>;

export const PROFILE = {
  name: "Mallikarjun Reddy",
  email: "mallireddy0912@gmail.com",
  github: "https://github.com/mallireddy09",
  linkedin: "https://www.linkedin.com/in/mallireddy09/",
  twitter: "https://x.com/mallireddy09",
  resume: "https://drive.google.com/file/d/1UppfWTSqy5KcXqWSr9PwjwqOBsqEcQPK/view?usp=sharing",
};

export const HERO_ROLES = ["A Data Engineer", "An AI/ML Engineer", "A Cloud Platform Engineer"];
export const HERO_SUMMARY = "Data & AI Engineer architecting scalable data pipelines, streaming architectures, and multi-cloud platforms across GCP, AWS, and Azure.";
export const PAST_IMPACT = [companies.nvidia, companies.microsoft, companies.homeDepot, companies.uber];

export const ABOUT_PARAGRAPHS = [
  "I design and optimize high-throughput data infrastructure that makes complex data reliable and useful. My work combines distributed processing with Spark/PySpark, scalable ingestion, and resilient multi-cloud architectures across AWS, GCP, and Azure to support analytics and intelligent systems.",
  "At NVIDIA, I work on the Data & Observability Platform. Prior consulting work at Microsoft and The Home Depot, along with Uber engagements via Nineleaps, informs my approach to performance, data quality, and dependable platforms in demanding production environments.",
  "I hold an M.S. in Data Science from the University at Buffalo. That foundation connects my infrastructure work with statistical thinking, machine learning, and the insights that well-designed data platforms make possible.",
];

export const ENGINEERING_PRINCIPLES = [
  { title: "Trust Before Throughput", text: "Fast data means little if people can’t trust it." },
  { title: "Design for the Bad Day", text: "Retries, failures, and unexpected inputs belong in the design, not the postmortem." },
  { title: "Make the Invisible Visible", text: "A system should tell you what happened, where, and why." },
  { title: "Keep Complexity Behind the Interface", text: "The infrastructure can be sophisticated. Using it shouldn’t have to be." },
];
