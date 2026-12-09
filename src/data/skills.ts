import type { Skill, SkillSection } from "../types/portfolio";
const s = (label: string, url: string): Skill => ({ label, url });

/** Every item appears in the published resume's skills or experience. */
export const coreExpertise: SkillSection = {
  heading: "Core Expertise",
  categories: [
    { label: "Programming", items: [s("Python", "https://docs.python.org/3/"), s("SQL", "https://www.postgresql.org/docs/current/tutorial-sql.html"), s("PySpark", "https://spark.apache.org/docs/latest/api/python/")] },
    { label: "Big Data & Streaming", items: [s("Apache Spark", "https://spark.apache.org/docs/latest/"), s("Spark Streaming", "https://spark.apache.org/docs/latest/streaming-programming-guide.html"), s("Kafka", "https://kafka.apache.org/documentation/"), s("Databricks", "https://docs.databricks.com/aws/en/")] },
    { label: "Cloud Platforms", items: [s("AWS", "https://docs.aws.amazon.com/"), s("GCP", "https://docs.cloud.google.com/docs"), s("Azure", "https://learn.microsoft.com/en-us/azure/"), s("Microsoft Fabric", "https://learn.microsoft.com/en-us/fabric/")] },
    { label: "Data Platforms", items: [s("Snowflake", "https://docs.snowflake.com/en/"), s("BigQuery", "https://docs.cloud.google.com/bigquery/docs"), s("Redshift", "https://docs.aws.amazon.com/redshift/latest/mgmt/welcome.html"), s("Delta Lake", "https://docs.delta.io/latest/index.html")] },
    { label: "Orchestration & Transformation", items: [s("Apache Airflow", "https://airflow.apache.org/docs/apache-airflow/stable/"), s("dbt", "https://docs.getdbt.com/docs/introduction"), s("Dataform", "https://docs.cloud.google.com/dataform/docs"), s("Azure Data Factory", "https://learn.microsoft.com/en-us/azure/data-factory/")] },
    { label: "Databases", items: [s("PostgreSQL", "https://www.postgresql.org/docs/current/"), s("MySQL", "https://dev.mysql.com/doc/refman/8.4/en/"), s("MongoDB", "https://www.mongodb.com/docs/")] },
    { label: "DevOps & Infrastructure", items: [s("Docker", "https://docs.docker.com/"), s("Kubernetes", "https://kubernetes.io/docs/"), s("Terraform", "https://developer.hashicorp.com/terraform/docs"), s("Azure DevOps", "https://learn.microsoft.com/en-us/azure/devops/?view=azure-devops")] },
    { label: "Observability", items: [s("Grafana", "https://grafana.com/docs/grafana/latest/"), s("Kibana", "https://www.elastic.co/docs/explore-analyze"), s("Elasticsearch", "https://www.elastic.co/docs/reference/elasticsearch"), s("OpenSearch", "https://docs.opensearch.org/latest/")] },
  ],
};

export const additionalTechnologies: SkillSection = {
  heading: "Additional Technologies",
  categories: [
    { label: "Cloud services", items: [s("S3", "https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html"), s("Glue", "https://docs.aws.amazon.com/glue/latest/dg/what-is-glue.html"), s("Lambda", "https://docs.aws.amazon.com/lambda/latest/dg/welcome.html"), s("Kinesis", "https://docs.aws.amazon.com/streams/latest/dev/introduction.html"), s("SNS", "https://docs.aws.amazon.com/sns/latest/dg/welcome.html"), s("SQS", "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html"), s("Dataflow", "https://docs.cloud.google.com/dataflow/docs"), s("Pub/Sub", "https://docs.cloud.google.com/pubsub/docs"), s("Synapse Analytics", "https://learn.microsoft.com/en-us/azure/synapse-analytics/"), s("Azure Functions", "https://learn.microsoft.com/en-us/azure/azure-functions/"), s("Azure Monitor", "https://learn.microsoft.com/en-us/azure/azure-monitor/overview")] },
    { label: "Big data ecosystem", items: [s("Hadoop", "https://hadoop.apache.org/docs/stable/"), s("HDFS", "https://hadoop.apache.org/docs/stable/hadoop-project-dist/hadoop-hdfs/HdfsUserGuide.html"), s("MapReduce", "https://hadoop.apache.org/docs/stable/hadoop-mapreduce-client/hadoop-mapreduce-client-core/MapReduceTutorial.html"), s("Hive", "https://hive.apache.org/docs/latest/"), s("Presto", "https://prestodb.github.io/docs/current/"), s("Apache Hudi", "https://hudi.apache.org/docs/overview"), s("Apache Iceberg", "https://iceberg.apache.org/docs/latest/"), s("DynamoDB", "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html")] },
    { label: "Applied machine learning", items: [s("scikit-learn", "https://scikit-learn.org/stable/user_guide.html"), s("TensorFlow", "https://www.tensorflow.org/guide"), s("PyTorch", "https://docs.pytorch.org/docs/stable/index.html"), s("BigQuery ML", "https://docs.cloud.google.com/bigquery/docs/bqml-introduction")] },
    { label: "Engineering tools", items: [s("Linux", "https://docs.kernel.org/"), s("Git", "https://git-scm.com/docs"), s("GitHub", "https://docs.github.com/"), s("GitLab", "https://docs.gitlab.com/"), s("Jenkins", "https://www.jenkins.io/doc/"), s("Java", "https://docs.oracle.com/en/java/"), s("JavaScript", "https://tc39.es/ecma262/"), s("C++", "https://isocpp.org/get-started"), s("React", "https://react.dev/learn")] },
    { label: "Analytics & BI", items: [s("Tableau", "https://help.tableau.com/current/pro/desktop/en-us/default.htm"), s("Power BI", "https://learn.microsoft.com/en-us/power-bi/"), s("Looker", "https://docs.cloud.google.com/looker/docs")] },
    { label: "Practices", items: [s("Agile (Scrum)", "https://scrumguides.org/scrum-guide.html"), s("Jira", "https://support.atlassian.com/jira-software-cloud/"), s("Confluence", "https://support.atlassian.com/confluence-cloud/")] },
  ],
};

const skillsSections: readonly SkillSection[] = [coreExpertise, additionalTechnologies];
export default skillsSections;
