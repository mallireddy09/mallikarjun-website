import type { Skill, SkillSection } from "../types/portfolio";
const s = (label: string, url: string): Skill => ({ label, url });

const skillsSections: SkillSection[] = [
  {
    heading: "Core Technologies",
    categories: [
      { label: "Languages", items: [s("Python", "https://docs.python.org/3/"), s("SQL", "https://www.postgresql.org/docs/current/tutorial-sql.html"), s("JavaScript", "https://tc39.es/ecma262/")] },
      { label: "Frameworks & Web", items: [s("PySpark", "https://spark.apache.org/docs/latest/api/python/"), s("React", "https://react.dev/learn"), s("REST APIs", "https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design")] },
      { label: "AI & Machine Learning", items: [s("GenAI", "https://docs.cloud.google.com/vertex-ai/generative-ai/docs/overview"), s("AI/ML", "https://developers.google.com/machine-learning/crash-course"), s("A/B Testing", "https://firebase.google.com/docs/ab-testing/ab-concepts")] },
    ],
  },
  {
    heading: "Data & Big Data",
    categories: [
      { label: "Data Warehousing & Lakehouse", items: [s("Snowflake", "https://docs.snowflake.com/en/"), s("Databricks", "https://docs.databricks.com/aws/en/"), s("Redshift", "https://docs.aws.amazon.com/redshift/latest/mgmt/welcome.html"), s("Delta Lake", "https://docs.delta.io/latest/index.html")] },
      { label: "Big Data & Ecosystems", items: [s("Spark", "https://spark.apache.org/docs/latest/"), s("SparkSQL", "https://spark.apache.org/docs/latest/sql-programming-guide.html"), s("Spark Streaming", "https://spark.apache.org/docs/latest/streaming-programming-guide.html"), s("Apache Flink", "https://nightlies.apache.org/flink/flink-docs-stable/"), s("Hadoop", "https://hadoop.apache.org/docs/stable/"), s("HDFS", "https://hadoop.apache.org/docs/stable/hadoop-project-dist/hadoop-hdfs/HdfsUserGuide.html"), s("MapReduce", "https://hadoop.apache.org/docs/stable/hadoop-mapreduce-client/hadoop-mapreduce-client-core/MapReduceTutorial.html"), s("Hive", "https://hive.apache.org/docs/latest/"), s("HBase", "https://hbase.apache.org/book.html"), s("Presto", "https://prestodb.github.io/docs/current/")] },
      { label: "Databases & Search Engines", items: [s("PostgreSQL", "https://www.postgresql.org/docs/current/"), s("MySQL", "https://dev.mysql.com/doc/refman/8.4/en/"), s("MongoDB", "https://www.mongodb.com/docs/"), s("Elasticsearch", "https://www.elastic.co/docs/reference/elasticsearch"), s("OpenSearch", "https://docs.opensearch.org/latest/")] },
    ],
  },
  {
    heading: "Data Pipelines & Orchestration",
    categories: [
      { label: "Transformation & Workflow", items: [s("Dataform", "https://docs.cloud.google.com/dataform/docs"), s("dbt", "https://docs.getdbt.com/docs/introduction"), s("Apache Airflow", "https://airflow.apache.org/docs/apache-airflow/stable/"), s("Kafka", "https://kafka.apache.org/documentation/"), s("Pub/Sub", "https://docs.cloud.google.com/pubsub/docs")] },
    ],
  },
  {
    heading: "Cloud Platforms",
    categories: [
      { label: "AWS", items: [s("S3", "https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html"), s("Lambda", "https://docs.aws.amazon.com/lambda/latest/dg/welcome.html"), s("EMR", "https://docs.aws.amazon.com/emr/latest/ManagementGuide/emr-what-is-emr.html"), s("SageMaker", "https://docs.aws.amazon.com/sagemaker/latest/dg/whatis.html"), s("Glue", "https://docs.aws.amazon.com/glue/latest/dg/what-is-glue.html"), s("Step Functions", "https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html"), s("ECS", "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/Welcome.html"), s("EKS", "https://docs.aws.amazon.com/eks/latest/userguide/what-is-eks.html"), s("SNS", "https://docs.aws.amazon.com/sns/latest/dg/welcome.html"), s("SQS", "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html"), s("AWS IAM", "https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html")] },
      { label: "GCP", items: [s("BigQuery", "https://docs.cloud.google.com/bigquery/docs"), s("Cloud Composer", "https://docs.cloud.google.com/composer/docs"), s("Cloud Run", "https://docs.cloud.google.com/run/docs"), s("GCS", "https://docs.cloud.google.com/storage/docs"), s("GCP IAM", "https://docs.cloud.google.com/iam/docs")] },
      { label: "Azure", items: [s("Microsoft Fabric", "https://learn.microsoft.com/en-us/fabric/"), s("Data Factory", "https://learn.microsoft.com/en-us/azure/data-factory/"), s("Synapse Analytics", "https://learn.microsoft.com/en-us/azure/synapse-analytics/"), s("Data Lake Gen2", "https://learn.microsoft.com/en-us/azure/storage/blobs/data-lake-storage-introduction")] },
    ],
  },
  {
    heading: "Architecture & DevOps",
    categories: [
      { label: "Data Architecture", items: [s("Data Lakes", "https://docs.aws.amazon.com/lake-formation/latest/dg/what-is-lake-formation.html"), s("Lakehouses", "https://docs.databricks.com/aws/en/lakehouse/"), s("ETL/ELT Design", "https://learn.microsoft.com/en-us/azure/architecture/data-guide/relational-data/etl"), s("Data Modeling", "https://learn.microsoft.com/en-us/power-bi/guidance/star-schema"), s("Object Storage", "https://docs.cloud.google.com/storage/docs/introduction"), s("Data Quality", "https://docs.cloud.google.com/dataplex/docs/use-auto-data-quality"), s("Data Governance", "https://learn.microsoft.com/en-us/purview/data-governance-overview")] },
      { label: "DevOps & CI/CD", items: [s("Linux", "https://docs.kernel.org/"), s("Terraform", "https://developer.hashicorp.com/terraform/docs"), s("Docker", "https://docs.docker.com/"), s("Kubernetes", "https://kubernetes.io/docs/"), s("Git", "https://git-scm.com/docs"), s("Azure DevOps", "https://learn.microsoft.com/en-us/azure/devops/?view=azure-devops"), s("CI/CD", "https://learn.microsoft.com/en-us/azure/devops/pipelines/overview?view=azure-devops")] },
      { label: "Observability & Monitoring", items: [s("Grafana", "https://grafana.com/docs/grafana/latest/"), s("Kibana", "https://www.elastic.co/docs/explore-analyze"), s("Azure Monitor", "https://learn.microsoft.com/en-us/azure/azure-monitor/overview")] },
    ],
  },
  {
    heading: "Tools & Practices",
    categories: [
      { label: "Visualization & BI", items: [s("Tableau", "https://help.tableau.com/current/pro/desktop/en-us/default.htm"), s("Power BI", "https://learn.microsoft.com/en-us/power-bi/")] },
      { label: "Methodologies & Management", items: [s("SDLC", "https://aws.amazon.com/what-is/sdlc/"), s("Agile (Scrum)", "https://scrumguides.org/scrum-guide.html"), s("Jira", "https://support.atlassian.com/jira-software-cloud/"), s("Confluence", "https://support.atlassian.com/confluence-cloud/"), s("Trello", "https://support.atlassian.com/trello/")] },
    ],
  },
];

export default skillsSections;
