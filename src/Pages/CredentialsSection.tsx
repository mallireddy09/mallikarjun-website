import styled from "styled-components";
import OrganizationTimeline from "../Components/OrganizationTimeline";
import Title from "../Components/Title";
import { education } from "../data/experience";
import { MainLayout } from "../styles/shared";
import CertificationsSection from "./CertificationsSection";

export default function CredentialsSection() {
  return <CredentialsStyled>
    <Title title="Credentials" />
    <div className="credentials-stack">
      <div className="credentials-subsection" data-subsection="certifications">
        <CertificationsSection />
      </div>
      <div className="credentials-subsection" data-subsection="education">
        <OrganizationTimeline title="Education" listLabel="Schools" groups={education} embedded />
      </div>
    </div>
  </CredentialsStyled>;
}

const CredentialsStyled = styled(MainLayout)`
  .credentials-stack {
    display: grid;
    gap: clamp(2rem, 4vw, 3rem);
    margin-top: 1.75rem;
  }
  .credentials-subsection + .credentials-subsection {
    padding-top: clamp(1.75rem, 3.5vw, 2.75rem);
    border-top: 1px solid var(--border-subtle);
  }
`;
