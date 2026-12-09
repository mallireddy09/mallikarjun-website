import type { ComponentPropsWithRef, MouseEventHandler } from "react";
import { Link as RouterLink, useInRouterContext } from "react-router-dom";
import styled from "styled-components";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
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

export default function PrimaryButton({ title, href, showDownloadIcon = false, iconSrc, iconOnly = false, preview, download, solid = false }: {
  title: string; href?: string; showDownloadIcon?: boolean; iconSrc?: string; iconOnly?: boolean; preview?: HeroPreviewDetails;
  /** File name for a same-origin download link. */
  download?: string; solid?: boolean;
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
  const linkProps = { "aria-label": iconOnly ? title : undefined, title: iconOnly && !showPreview ? title : undefined, download };
  const content = <>
    {showDownloadIcon && (iconSrc ? <img src={iconSrc} alt="" width="44" height="44" /> : <FileDownloadOutlinedIcon />)}
    {!iconOnly && title}
  </>;
  const link = href
    ? <Link href={destination} onClick={isHash && !inRouter ? handleStandaloneHashClick : undefined} {...linkProps}>{content}</Link>
    : <RouterLink to={destination} {...linkProps}>{content}</RouterLink>;
  return (
    <PrimaryButtonStyled className={[iconOnly && "icon-only", solid && "is-solid"].filter(Boolean).join(" ") || undefined}>
      {showPreview ? <ProfileLinkPreview label={title} href={destination} {...preview}>{link}</ProfileLinkPreview> : link}
    </PrimaryButtonStyled>
  );
}

const PrimaryButtonStyled = styled.div`
  margin-left: 0; cursor: pointer; display: inline-flex; font-size: 0.9rem; position: relative; -webkit-tap-highlight-color: transparent;
  @media screen and (max-width: 480px) { font-size: 0.8rem; }
  img { display: block; object-fit: contain; }
  &.icon-only a {
    width: 58px; height: 58px; min-height: 58px; padding: 0; border-width: 1px; border-radius: 50%;
    img { width: 48px; height: 48px; }
    &:hover { transform: translateY(-3px); }
  }
  a {
    display: flex; align-items: center; gap: 0.5rem; justify-content: center; min-height: 48px; padding: 0.75rem 1.35rem;
    border: 2px solid var(--border-color); border-radius: 50px; background: transparent; color: var(--white-color); font-weight: 700;
    transition: background 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease, transform 0.3s ease; position: relative; z-index: 1;
    &:hover { transform: translateY(-2px); box-shadow: 0 4px 16px rgba(var(--primary-color-rgb), 0.3); border-color: var(--primary-color); background: var(--glass-bg); }
    @media screen and (max-width: 480px) { padding: 0.7rem 1.1rem; }
    @media (prefers-reduced-motion: reduce) { transition: none; &:hover { transform: none; } }
  }
  &.is-solid a { background: var(--cta-background); border-color: var(--cta-background); color: #fff; }
  &.is-solid a:hover { background: var(--cta-background-hover); border-color: var(--cta-background-hover); }
`;
