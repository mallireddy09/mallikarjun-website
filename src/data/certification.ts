import googleCloudCertificate from "../img/certification/google_cloud_pde.png";
import google_da from "../img/certification/google_da.png";
import google_ada from "../img/certification/google_ada.png";
import fabric_de from "../img/certification/fabric_de.png";
import fabric_ae from "../img/certification/fabric_ae.png";
import databricks_de from "../img/certification/databricks_de.png";
import google_ai from "../img/certification/google_ai.png";
import mongodb_python from "../img/certification/mongodb_python.png";
import googleCloudThumbnail from "../img/certification/google_cloud_pde-thumb.webp?no-inline";
import googleDaThumbnail from "../img/certification/google_da-thumb.webp?no-inline";
import googleAdaThumbnail from "../img/certification/google_ada-thumb.webp?no-inline";
import fabricDeThumbnail from "../img/certification/fabric_de-thumb.webp?no-inline";
import fabricAeThumbnail from "../img/certification/fabric_ae-thumb.webp?no-inline";
import databricksDeThumbnail from "../img/certification/databricks_de-thumb.webp?no-inline";
import googleAiThumbnail from "../img/certification/google_ai-thumb.webp?no-inline";
import mongodbPythonThumbnail from "../img/certification/mongodb_python-thumb.webp?no-inline";

export interface Certification {
  id: number;
  title: string;
  issuer: string;
  /** YYYY-MM-DD; omitted when the year is unknown. */
  issuedOn?: string;
  /** Set only when the issuer's public verification page states an expiry. */
  expiresOn?: string;
  image: string;
  thumbnail: string;
  badge?: boolean;
  verificationUrl: string;
}

/** Data engineering credentials, in display priority order. */
export const featuredCertificates: readonly Certification[] = [
  {
    id: 7, title: "Professional Data Engineer", issuer: "Google Cloud",
    issuedOn: "2026-12-04", expiresOn: "2028-12-04", image: googleCloudCertificate, thumbnail: googleCloudThumbnail,
    verificationUrl: "https://www.credly.com/badges/e685f75e-fefa-4d3e-80a3-2ff35a80293a/public_url",
  },
  {
    id: 1, title: "Databricks Certified Data Engineer Associate", issuer: "Databricks",
    issuedOn: "2025-05-07", expiresOn: "2027-05-07", image: databricks_de, thumbnail: databricksDeThumbnail,
    verificationUrl: "https://credentials.databricks.com/8ca3ee91-7899-4768-8561-b97f73212f26#acc.KTm4D2PX",
  },
  {
    id: 0, title: "Microsoft Certified: Fabric Data Engineer Associate", issuer: "Microsoft",
    issuedOn: "2025-06-04", image: fabric_de, thumbnail: fabricDeThumbnail,
    verificationUrl: "https://learn.microsoft.com/en-us/users/mallikarjunreddyreddy-8205/credentials/9403c3b7fd194e40?ref=https%3A%2F%2Fwww.linkedin.com%2F",
  },
  {
    id: 2, title: "Microsoft Certified: Fabric Analytics Engineer Associate", issuer: "Microsoft",
    issuedOn: "2025-12-17", image: fabric_ae, thumbnail: fabricAeThumbnail,
    verificationUrl: "https://learn.microsoft.com/en-us/users/mallikarjunreddy-2285/credentials/4a376e49f70a72db?ref=https%3A%2F%2Fwww.linkedin.com%2F",
  },
];

export const additionalCertificates: readonly Certification[] = [
  {
    id: 4, title: "Python Developer Path", issuer: "MongoDB",
    issuedOn: "2025-12-14", image: mongodb_python, thumbnail: mongodbPythonThumbnail,
    verificationUrl: "https://learn.mongodb.com/c/FAQbNALQS6iuMPSkPIic8A",
  },
  {
    id: 3, title: "Google AI Professional Certificate", issuer: "Google · Coursera",
    issuedOn: "2026-03-01", image: google_ai, thumbnail: googleAiThumbnail,
    verificationUrl: "https://coursera.org/verify/professional-cert/HGEI9QEU0QTD",
  },
  {
    id: 5, title: "Google Data Analytics Professional Certificate", issuer: "Google · Coursera",
    image: google_da, thumbnail: googleDaThumbnail, badge: true,
    verificationUrl: "https://www.coursera.org/account/accomplishments/professional-cert/YZ8AU1NDBEO3",
  },
  {
    id: 6, title: "Google Advanced Data Analytics Professional Certificate", issuer: "Google · Coursera",
    image: google_ada, thumbnail: googleAdaThumbnail, badge: true,
    verificationUrl: "https://www.coursera.org/account/accomplishments/professional-cert/TUFMXDMX0KHC",
  },
];
