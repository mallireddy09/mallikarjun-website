export const SECTIONS = [
  { id: "home", path: "/", label: "Home" },
  { id: "about", path: "/about", label: "About" },
  { id: "experience", path: "/experience", label: "Experience" },
  { id: "projects", path: "/projects", label: "Projects" },
  { id: "skills", path: "/skills", label: "Skills" },
  { id: "certifications", path: "/certifications", label: "Certifications" },
  { id: "education", path: "/education", label: "Education" },
  { id: "blogs", path: "/blogs", label: "Blogs" },
  { id: "contact", path: "/contact", label: "Contact" },
] as const;

export type SectionId = typeof SECTIONS[number]["id"];
const VALID_SECTIONS = new Map<string, SectionId>(SECTIONS.map(s => [s.id, s.id]));
VALID_SECTIONS.set("certification", "certifications");

export function resolveSectionId(value: string): SectionId | undefined {
  return VALID_SECTIONS.get(value);
}
