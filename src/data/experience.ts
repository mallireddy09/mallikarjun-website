import { formatEmploymentPeriod, type EmploymentPeriod } from "../helper/employmentDates";
import type { Company, TimelineEntry, TimelineFact } from "../types/portfolio";
import { companies } from "./profile";

const { nvidia, homeDepot, microsoft, buffalo, nineleaps, uber, gitam } = companies;

export type EngagementType = "Consulting" | "Internship" | "Student employment";
type Organization = Company | string;

export interface ExperienceRole extends EmploymentPeriod {
  title: string;
  employer: Organization;
  client?: Organization;
  engagement?: EngagementType;
  note?: string;
  highlights: readonly string[];
}

/**
 * One entry per engagement, newest first. Titles, months, and highlights follow the published resume;
 * client relationships and the University at Buffalo roles come from earlier site content.
 */
export const roles: readonly ExperienceRole[] = [
  {
    title: "Software Engineer - Data and Observability Platform", employer: nvidia, start: "2026-06", end: null,
    highlights: [
      "Engineered telemetry pipelines with Kafka, Elasticsearch, and OpenSearch that process billions of operational events for real-time observability, reliability analytics, and capacity forecasting.",
      "Built Python services and tuned SQL data models with partitioning and query optimization to reduce processing latency.",
      "Deployed cloud-native services on Kubernetes with Grafana and Kibana monitoring and alerting to maintain production availability.",
    ],
  },
  {
    title: "Data Engineer", employer: "Insight Global LLC", client: homeDepot, engagement: "Consulting", start: "2026-05", end: "2026-06",
    highlights: [
      "Engineered BigQuery ETL pipelines integrating labor, warehouse, and operational data for supply chain analytics across distribution centers.",
      "Optimized BigQuery SQL with window functions, partitioning, clustering, and query tuning to improve performance and reduce slot consumption.",
      "Implemented automated data quality checks, schema validation, monitoring, and reconciliation for production analytics pipelines.",
    ],
  },
  {
    title: "Data Analyst & Engineer", employer: "Randstad Digital LLC", client: microsoft, engagement: "Consulting", start: "2026-04", end: "2026-04",
    highlights: [
      "Built Azure Data Factory and Databricks solutions that automated data validations, cutting manual data handling by 30% and reporting errors by 15%.",
      "Executed validation, testing, and UAT workflows that maintained 99%+ data accuracy across reporting systems.",
    ],
  },
  {
    title: "Data Engineer", employer: "IGATE Solutions LLC", client: microsoft, engagement: "Consulting", start: "2026-01", end: "2026-04",
    highlights: [
      "Led development of a Microsoft Fabric enterprise data warehouse supporting 15+ reporting use cases.",
      "Implemented a Medallion (Raw, Standard, Curated) architecture across 25+ sources with reusable pipelines, centralized logging, monitoring, and alerting.",
      "Reduced API-ingestion runtime by 70% through parallelized, event-driven workflows, and release effort by 80% with Terraform and Azure DevOps CI/CD.",
    ],
  },
  {
    title: "Machine Learning Engineer Intern - Data", employer: "Y Stem and Chess Inc", client: microsoft, engagement: "Consulting", start: "2025-03", end: "2025-12",
    highlights: [
      "Enabled near real-time synchronization for 5+ healthcare sources with AWS Glue, S3, and Lambda.",
      "Built a reusable Apache Hudi framework for incremental processing and SCD Type 1/2 management, accelerating queries by 40%.",
      "Reduced ETL runtime by 25% by optimizing pipelines, with Terraform provisioning, Azure DevOps CI/CD, and Airflow orchestration.",
    ],
  },
  {
    title: "Data Engineer", employer: buffalo, engagement: "Student employment", start: "2024-08", end: "2025-01",
    note: "Student Assistant State Employee", highlights: [],
  },
  {
    title: "Data Engineer", employer: buffalo, engagement: "Student employment", start: "2023-10", end: "2024-02",
    note: "Student Assistant (Campus Dining & Shops)", highlights: [],
  },
  {
    title: "Member of Technical Staff II", employer: nineleaps, client: uber, engagement: "Consulting", start: "2022-08", end: "2023-04",
    highlights: [
      "Built transportation data pipelines on GCP (BigQuery, Dataflow, Cloud Storage), improving rider-matching data accuracy by 25% across high-volume trip datasets.",
      "Streamlined API-driven ingestion and transformation with Pub/Sub, Dataflow, and BigQuery, improving data delivery speed by 20%.",
      "Improved secure data access and query performance with GCP IAM, BigQuery, and Presto.",
    ],
  },
  {
    title: "Graduate Engineering Intern", employer: nineleaps, client: "Tim Hortons", engagement: "Internship", start: "2022-01", end: "2022-08",
    highlights: [
      "Built distributed pipelines with Azure Data Factory, Databricks, and Azure Synapse that process millions of payment and customer events.",
      "Developed event-driven services with Azure Functions and Stream Analytics for real-time transaction processing and low-latency delivery.",
      "Implemented monitoring, alerting, and automated deployments with Azure Monitor, Log Analytics, Jenkins, and Kubernetes.",
    ],
  },
];

const nameOf = (organization: Organization) => typeof organization === "string" ? organization : organization.name;
const fact = (label: string, organization: Organization): TimelineFact =>
  typeof organization === "string" ? { label, value: organization } : { label, value: organization.name, url: organization.url };
const logoOf = (organization?: Organization) => organization && typeof organization !== "string" ? organization.logo : undefined;

export function toTimelineEntry(role: ExperienceRole): TimelineEntry {
  const facts = [fact("Employer", role.employer)];
  if (role.client) facts.push(fact("Client", role.client));
  if (role.engagement) facts.push({ label: "Engagement", value: role.engagement });
  return {
    id: `${role.start}-${nameOf(role.employer)}-${role.title}`,
    title: role.title,
    logo: logoOf(role.client) ?? logoOf(role.employer),
    facts,
    period: formatEmploymentPeriod(role),
    current: role.end === null,
    note: role.note,
    highlights: role.highlights,
  };
}

const experience: readonly TimelineEntry[] = roles.map(toTimelineEntry);

export const education: readonly TimelineEntry[] = [
  {
    id: "buffalo-ms", title: "Master of Science in Data Sciences & Applications", logo: buffalo.logo,
    facts: [{ label: "University", value: buffalo.name, url: buffalo.url }], period: "Graduated 2025", note: "GPA 3.86/4.0",
  },
  {
    id: "gitam-btech", title: "Bachelor of Technology in Computer Science and Engineering", logo: gitam.logo,
    facts: [{ label: "University", value: gitam.name, url: gitam.url }], period: "Graduated 2022", note: "GPA 3.6/4.0",
  },
];

export default experience;
