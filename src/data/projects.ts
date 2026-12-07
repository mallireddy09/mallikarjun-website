import { publicAsset } from "../helper/publicAsset";
import type { Project } from "../types/portfolio";

const projects: Project[] = [
  { id: 1, preview: { kind: "finance" }, category: "React Native / App Development", url: "https://play.google.com/store/apps/details?id=com.ksk_expense_manager", title: "Track My Money" },
  { id: 2, preview: { kind: "rocket", image: publicAsset("/images/3d/spacex-pad-live.webp") }, category: "Machine Learning", url: "https://github.com/mallireddy09/IBM-Applied-Data-Science-Capstone-Project/tree/main/IBM-Data-Science-Capstone-SpaceX-main", title: "SpaceX Falcon 9 First Stage Landing Prediction" },
];

export default projects;
