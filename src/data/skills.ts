import type { SkillSection } from "../types/portfolio";

export const skillMatrix: SkillSection[] = [
  {
    heading: "Languages & Programming", symbol: "code",
    items: [
      { label: "Python", url: "https://docs.python.org/3/", logo: "python.png" },
      { label: "SQL", url: "https://www.postgresql.org/docs/current/tutorial-sql.html", symbol: "database" },
      { label: "JavaScript", url: "https://tc39.es/ecma262/", logo: "javascript.svg" },
      { label: "PySpark", url: "https://spark.apache.org/docs/latest/api/python/", logo: "spark.svg" },
      { label: "REST APIs", url: "https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design", symbol: "code" },
      { label: "React", url: "https://react.dev/learn", logo: "react.png" },
    ],
  },
  {
    heading: "Ingestion & Streaming", symbol: "stream",
    items: [
      { label: "Apache Kafka", url: "https://kafka.apache.org/documentation/", logo: "kafka.svg" },
      { label: "Spark Streaming", url: "https://spark.apache.org/docs/latest/streaming-programming-guide.html", logo: "spark.svg" },
    ],
  },
  {
    heading: "Processing & Orchestration", symbol: "workflow",
    items: [
      { label: "Apache Spark", url: "https://spark.apache.org/docs/latest/", logo: "spark.svg" },
      { label: "Apache Airflow", url: "https://airflow.apache.org/docs/apache-airflow/stable/", logo: "airflow.png" },
      { label: "dbt", url: "https://docs.getdbt.com/docs/introduction", logo: "dbt.svg" },
      { label: "Dataform", url: "https://docs.cloud.google.com/dataform/docs", logo: "dataform.svg" },
      { label: "Apache Flink", url: "https://nightlies.apache.org/flink/flink-docs-stable/", logo: "flink.png" },
    ],
  },
  {
    heading: "Storage, Lakehouse & Databases", symbol: "database",
    items: [
      { label: "Databricks", url: "https://docs.databricks.com/aws/en/", logo: "databricks.png" },
      { label: "Snowflake", url: "https://docs.snowflake.com/en/", logo: "snowflake.png" },
      { label: "Delta Lake", url: "https://docs.delta.io/latest/index.html", logo: "delta-lake.svg" },
      { label: "Redshift", url: "https://docs.aws.amazon.com/redshift/latest/mgmt/welcome.html", logo: "redshift.png" },
      { label: "BigQuery", url: "https://docs.cloud.google.com/bigquery/docs", logo: "bigquery.svg" },
      { label: "PostgreSQL", url: "https://www.postgresql.org/docs/current/", logo: "postgresql.svg" },
      { label: "MongoDB", url: "https://www.mongodb.com/docs/", logo: "mongodb.svg" },
      { label: "Elasticsearch", url: "https://www.elastic.co/docs/reference/elasticsearch", logo: "elasticsearch.svg" },
      { label: "OpenSearch", url: "https://docs.opensearch.org/latest/", logo: "opensearch.svg" },
    ],
  },
  {
    heading: "Observability, BI & Quality", symbol: "pulse",
    items: [
      { label: "Grafana", url: "https://grafana.com/docs/grafana/latest/", logo: "grafana.svg" },
      { label: "Kibana", url: "https://www.elastic.co/docs/explore-analyze", logo: "kibana.svg" },
      { label: "Azure Monitor", url: "https://learn.microsoft.com/en-us/azure/azure-monitor/overview", logo: "azure-monitor.svg" },
      { label: "Data Quality", url: "https://docs.cloud.google.com/dataplex/docs/use-auto-data-quality", symbol: "quality" },
      { label: "Tableau", url: "https://help.tableau.com/current/pro/desktop/en-us/default.htm", logo: "tableau.png" },
      { label: "Power BI", url: "https://learn.microsoft.com/en-us/power-bi/", logo: "power-bi.svg" },
      { label: "Data Governance", url: "https://learn.microsoft.com/en-us/purview/data-governance-overview", symbol: "governance" },
    ],
  },
  {
    heading: "Cloud Infrastructure & DevOps", symbol: "cloud",
    items: [
      { label: "AWS (S3, EMR, Lambda, EKS)", url: "https://docs.aws.amazon.com/", logo: "aws.svg" },
      { label: "GCP", url: "https://docs.cloud.google.com/", logo: "google-cloud.svg" },
      { label: "Azure", url: "https://learn.microsoft.com/en-us/azure/", logo: "azure.svg" },
      { label: "Terraform", url: "https://developer.hashicorp.com/terraform/docs", logo: "terraform.svg" },
      { label: "Docker", url: "https://docs.docker.com/", logo: "docker.svg" },
      { label: "Kubernetes", url: "https://kubernetes.io/docs/", logo: "kubernetes.svg" },
      { label: "Linux", url: "https://docs.kernel.org/", logo: "linux.png" },
      { label: "CI/CD", url: "https://learn.microsoft.com/en-us/azure/devops/pipelines/overview?view=azure-devops", symbol: "workflow" },
      { label: "Git", url: "https://git-scm.com/docs", logo: "git.svg" },
    ],
  },
];
