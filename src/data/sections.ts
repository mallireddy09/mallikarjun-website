export const SECTIONS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "certifications", label: "Certifications" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = typeof SECTIONS[number]["id"];
const VALID_SECTIONS = new Map<string, SectionId>(SECTIONS.map(s => [s.id, s.id]));
VALID_SECTIONS.set("certification", "certifications");

export function resolveSectionId(value: string): SectionId | undefined {
  return VALID_SECTIONS.get(value);
}
