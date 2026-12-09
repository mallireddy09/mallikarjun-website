export const SECTIONS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "principles", label: "Principles" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Expertise" },
  { id: "projects", label: "Projects" },
  { id: "certifications", label: "Certifications" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = typeof SECTIONS[number]["id"];
const VALID_SECTIONS = new Map<string, SectionId>(SECTIONS.map(s => [s.id, s.id]));
VALID_SECTIONS.set("certification", "certifications");
VALID_SECTIONS.set("expertise", "skills");

export function resolveSectionId(value: string): SectionId | undefined {
  return VALID_SECTIONS.get(value);
}

/** First path segment of a legacy section URL such as /about; the root maps to home. */
export function pathToSectionId(pathname: string) {
  if (!pathname || pathname === "/") return "home";
  return pathname.replace(/^\//, "").split("/")[0] || "home";
}
