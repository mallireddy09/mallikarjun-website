import type { ComponentPropsWithRef, MouseEventHandler } from "react";
import { Link as RouterLink, useInRouterContext } from "react-router-dom";
import styled from "styled-components";
import { PROFILE } from "../data/profile";
import { scrollToSection, useSectionNavigation } from "../helper/navigation";
import ExternalLink from "./ExternalLink";
import ProfileLinkPreview, { type HeroPreviewDetails } from "./ProfileLinkPreview";

function RoutedSectionLink({ href, onClick, ...props }: ComponentPropsWithRef<"a"> & { href: string }) {
  const navigateToSection = useSectionNavigation();
  return <a {...props} href={href} onClick={event => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    event.preventDefault();
    navigateToSection(href.slice(1));
  }} />;
}

export default function PrimaryButton({ title, href, iconSrc, preview }: {
  title: string; href?: string; iconSrc?: string; preview?: HeroPreviewDetails;
}) {
  const inRouter = useInRouterContext();
  const destination = href || PROFILE.resume;
  const isHash = destination.startsWith("#");
  const isInternal = isHash || (destination.startsWith("/") && !destination.startsWith("//"));
  const showPreview = preview && (!isInternal || preview.kind === "resume");
  const Link = isHash && inRouter ? RoutedSectionLink : isInternal ? "a" : ExternalLink;
  const handleStandaloneHashClick: MouseEventHandler<HTMLAnchorElement> = event => {
    event.preventDefault();
    scrollToSection(destination.slice(1));
  };
  const content = <>
    {iconSrc && <img src={iconSrc} alt="" width="24" height="24" />}
    <span>{title}</span>
  </>;
  const link = href || !inRouter
    ? <Link href={destination} onClick={isHash && !inRouter ? handleStandaloneHashClick : undefined}>{content}</Link>
    : <RouterLink to={destination}>{content}</RouterLink>;
  return (
    <PrimaryButtonStyled>
      {showPreview ? <ProfileLinkPreview label={title} href={destination} {...preview}>{link}</ProfileLinkPreview> : link}
    </PrimaryButtonStyled>
  );
}

const PrimaryButtonStyled = styled.div`
  margin-left: 0; cursor: pointer; display: inline-flex; font-size: 0.9375rem; position: relative; -webkit-tap-highlight-color: transparent;
  img { display: block; width: 24px; height: 24px; object-fit: contain; }
  a {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    min-height: 48px; padding: 10px 20px; white-space: nowrap;
    border: 1px solid var(--accent-border); border-radius: var(--radius-md);
    background-color: var(--accent); color: var(--ink-on-accent); font-weight: 600;
    transition: background-color 0.2s var(--ease-out), border-color 0.2s var(--ease-out), color 0.2s var(--ease-out), transform 0.15s var(--ease-out);
    position: relative; z-index: 1;
    span { color: inherit; }
    &:hover { background-color: var(--accent-hover); }
    &:active { transform: scale(0.98); }
  }
  @media (prefers-reduced-motion: reduce) {
    a { transition: none; &:active { transform: none; } }
  }
`;
