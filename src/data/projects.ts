import { publicAsset } from "../helper/publicAsset";
import type { Project } from "../types/portfolio";

/** Facts below come from the linked listing or repository; previews are simulations. */
const projects: Project[] = [
  {
    id: 2, preview: { kind: "rocket", image: publicAsset("/images/3d/spacex-pad-live.webp") }, category: "Machine Learning",
    url: "https://github.com/mallireddy09/IBM-Applied-Data-Science-Capstone-Project/tree/main/IBM-Data-Science-Capstone-SpaceX-main",
    linkLabel: "View the repository on GitHub",
    title: "SpaceX Falcon 9 First Stage Landing Prediction",
    type: "Course capstone · IBM Data Science Professional Certificate",
    summary: "Predict whether a Falcon 9 first stage lands successfully. Much of a Falcon 9 launch's cost advantage comes from reusing the first stage, so landing predictions inform launch-cost estimates.",
    stack: ["Python", "pandas", "BeautifulSoup", "SQLite", "Folium", "Plotly Dash", "scikit-learn"],
    flow: ["SpaceX REST API and Wikipedia launch tables", "pandas wrangling and feature encoding", "SQL and visual exploration", "Folium launch-site maps and a Plotly Dash dashboard", "Classifier training and evaluation"],
    results: [
      "Compared logistic regression, SVM, decision tree, and k-nearest neighbors, each tuned with 10-fold grid search.",
      "All four models reached 83.3% accuracy on the held-out 20% test split; the decision tree had the best cross-validation accuracy, 87.5%.",
    ],
  },
  {
    id: 1, preview: { kind: "finance" }, category: "React Native / App Development",
    url: "https://play.google.com/store/apps/details?id=com.ksk_expense_manager",
    linkLabel: "View the listing on Google Play",
    title: "Track My Money",
    type: "Published mobile app",
    summary: "A mobile app for tracking day-to-day expenses and income.",
    stack: ["React Native"],
    results: [
      "Published features include custom income and expense categories, PDF reports for chosen date ranges, and a savings meter with a six-month average.",
    ],
  },
];

export default projects;
