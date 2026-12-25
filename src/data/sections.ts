export const SECTIONS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "credentials", label: "Credentials" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = typeof SECTIONS[number]["id"];
export type NavSectionId = Exclude<SectionId, "home">;

export const NAV_SECTIONS = SECTIONS.filter(
  (section): section is Exclude<typeof SECTIONS[number], { readonly id: "home" }> => section.id !== "home",
);

const VALID_SECTIONS = new Map<string, SectionId>(SECTIONS.map(s => [s.id, s.id]));
VALID_SECTIONS.set("certification", "credentials");
VALID_SECTIONS.set("certifications", "credentials");
VALID_SECTIONS.set("education", "credentials");

export function resolveSectionId(value: string): SectionId | undefined {
  return VALID_SECTIONS.get(value);
}
