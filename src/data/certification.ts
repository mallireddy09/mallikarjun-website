import type { GalleryItem } from "../types/portfolio";
import googleCloudCertificate from "../img/certification/google_cloud_pde.png";
import google_da from "../img/certification/google_da.png";
import google_ada from "../img/certification/google_ada.png";
import fabric_de from "../img/certification/fabric_de.png";
import fabric_ae from "../img/certification/fabric_ae.png";
import databricks_de from "../img/certification/databricks_de.png";
import google_ai from "../img/certification/google_ai.png";
import mongodb_python from "../img/certification/mongodb_python.png";
import blog1 from "../img/blogs/blog1.png";

const certificates: GalleryItem[] = [
  { id: 7, title: "Google Cloud Certified: Professional Data Engineer", by: "Google Cloud", date: "4", month: "December", image: googleCloudCertificate, link: "https://www.credly.com/badges/e685f75e-fefa-4d3e-80a3-2ff35a80293a/public_url" },
  { id: 0, title: "Microsoft Certified: Fabric Data Engineer Associate", by: "Microsoft", date: "4", month: "June", image: fabric_de, link: "https://www.linkedin.com/in/mallireddy09/" },
  { id: 1, title: "Databricks Certified Data Engineer Associate", by: "Databricks", date: "7", month: "May", image: databricks_de, link: "https://www.linkedin.com/in/mallireddy09/" },
  { id: 2, title: "Microsoft Certified: Fabric Analytics Engineer Associate", by: "Microsoft", date: "17", month: "December", image: fabric_ae, link: "https://www.linkedin.com/in/mallireddy09/" },
  { id: 4, title: "MongoDB Python Developer Path", by: "MongoDB", date: "14", month: "December", image: mongodb_python, link: "https://www.linkedin.com/in/mallireddy09/" },
  { id: 5, title: "Google Data Analytics Professional Certificate", by: "Coursera-GOOGLE", date: "16", month: "November", image: google_da, link: "https://www.coursera.org/account/accomplishments/professional-cert/YZ8AU1NDBEO3" },
  { id: 6, title: "Google Advanced Data Analytics Professional Certificate", by: "Coursera-GOOGLE", date: "16", month: "November", image: google_ada, link: "https://www.coursera.org/account/accomplishments/professional-cert/TUFMXDMX0KHC" },
  { id: 3, title: "Google AI Professional Certificate", by: "Coursera-GOOGLE", date: "1", month: "March", image: google_ai, link: "https://coursera.org/verify/professional-cert/HGEI9QEU0QTD" },
];

export const blogs: GalleryItem[] = [
  { id: 1, title: "Machine Learning Algorithms Guide", date: "13", month: "October", image: blog1, link: "https://medium.com/@mallireddy09/machine-learning-algorithms-guide-9e1323b36dc6" },
];

export default certificates;
