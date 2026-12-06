import styled from "styled-components";
import AnimatedSection from "../Components/AnimatedSection";
import { CompanyLogo } from "../Components/CompanyImpactPreview";
import ExternalLink from "../Components/ExternalLink";
import experience, { type ExperienceRole } from "../data/experience";
import { InnerLayout, MainLayout } from "../styles/shared";

function RoleDetails({ role, showPeriod = false }: { role: ExperienceRole; showPeriod?: boolean }) {
  return <>
    <div className="experience-row">
      <h4>{role.title}</h4>
      {showPeriod && <p className="experience-date">{role.period}</p>}
    </div>
    {role.text && <p className="experience-note">{role.text}</p>}
  </>;
}

export default function ExperienceSection() {
  return (
    <MainLayout>
      <ExperienceStyled>
        <AnimatedSection><h2>Experience</h2></AnimatedSection>
        <InnerLayout>
          <ol className="resume-content experience-timeline" role="list" aria-label="Employers">
            {experience.map(({ company, period, roles }) => (
              <li className="experience-company" key={company.name}>
                <div className="experience-row experience-company-row">
                  <h3>
                    <ExternalLink className="experience-employer" href={company.url}>
                      <span className="experience-badge"><CompanyLogo src={company.logo} /></span>
                      <span className="experience-name">{company.name}</span>
                    </ExternalLink>
                  </h3>
                  <p className="experience-date">{period ?? roles[0].period}</p>
                </div>
                <div className="experience-company-roles">
                  {roles.length === 1 ? <RoleDetails role={roles[0]} /> : (
                    <ol className="experience-roles" role="list" aria-label={`Roles at ${company.name}`}>
                      {roles.map(role => <li key={role.period}><RoleDetails role={role} showPeriod /></li>)}
                    </ol>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </InnerLayout>
      </ExperienceStyled>
    </MainLayout>
  );
}

const ExperienceStyled = styled.div`
  --badge-size: 3.25rem;
  --badge-center: calc(var(--badge-size) / 2);
  --badge-gap: 1.25rem;
  --content-inset: calc(var(--badge-size) + var(--badge-gap));
  --company-gap: 2.5rem;
  --role-gap: 1rem;
  --role-dot-center: .73rem;

  h2 {
    color: var(--white-color);
    font-size: clamp(1.75rem, 4vw, 2.25rem);
    line-height: 1.2;
    font-weight: 800;
  }
  .experience-company { position: relative; }
  .experience-company:not(:last-child) {
    padding-bottom: var(--company-gap);
    &::before {
      content: "";
      position: absolute;
      top: var(--badge-center);
      bottom: calc(-1 * var(--badge-center));
      left: var(--badge-center);
      width: 1px;
      background: var(--border-color);
    }
  }
  .experience-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    column-gap: 1rem;
    align-items: baseline;
  }
  .experience-company-row { align-items: center; }
  .experience-employer {
    display: inline-flex;
    align-items: center;
    gap: var(--badge-gap);
    color: var(--white-color);
    font-size: clamp(1.08rem, 2vw, 1.3rem);
    line-height: 1.3;
    font-weight: 800;
    &:hover, &:focus-visible { color: var(--primary-color); }
  }
  .experience-name { color: inherit; overflow-wrap: anywhere; }
  .experience-badge {
    position: relative;
    display: grid;
    place-items: center;
    flex: 0 0 var(--badge-size);
    width: var(--badge-size);
    height: var(--badge-size);
    padding: .2rem;
    border: 1px solid var(--border-color);
    border-radius: .75rem;
    background: var(--background-dark-grey);
    > span { width: 100%; height: 100%; margin: 0; }
  }
  .experience-company:first-child .experience-badge {
    border-color: var(--primary-color);
    box-shadow: 0 0 0 3px rgba(var(--primary-color-rgb), .15);
  }
  .experience-date, .experience-note {
    color: var(--font-light-color);
    font-size: .9rem;
    line-height: 1.45;
  }
  .experience-date { text-align: right; }
  .experience-company-roles {
    margin-top: .15rem;
    margin-left: var(--content-inset);
    h4 {
      color: var(--primary-color);
      font-size: clamp(1rem, 1.75vw, 1.125rem);
      line-height: 1.4;
      font-weight: 700;
      overflow-wrap: anywhere;
    }
  }
  .experience-roles {
    display: grid;
    gap: var(--role-gap);
    > li {
      position: relative;
      padding-left: 1.35rem;
      &::before {
        content: "";
        position: absolute;
        z-index: 1;
        top: var(--role-dot-center);
        left: 0;
        transform: translateY(-50%);
        width: .6rem;
        height: .6rem;
        border: 2px solid var(--primary-color);
        border-radius: 50%;
        background: var(--background-dark-color);
      }
      &:not(:last-child)::after {
        content: "";
        position: absolute;
        top: var(--role-dot-center);
        bottom: calc(-1 * (var(--role-gap) + var(--role-dot-center)));
        left: calc(.3rem - .5px);
        width: 1px;
        background: var(--border-color);
      }
    }
  }
  @media (max-width: 640px) {
    --badge-size: 2.75rem;
    --badge-gap: .85rem;
    --company-gap: 2rem;

    .experience-row { grid-template-columns: minmax(0, 1fr); row-gap: .125rem; }
    .experience-company-row .experience-date { margin-left: var(--content-inset); }
    .experience-date { text-align: left; }
    .experience-company-roles { margin-top: .4rem; }
  }
`;
