import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import {
  ABOUT_CTA,
  ABOUT_HEADING,
  ABOUT_PARAGRAPHS,
  ABOUT_SUBTITLE,
  ENGINEERING_PRINCIPLES,
  ENGINEERING_PRINCIPLES_HEADING,
} from "../data/profile";
import AboutSection from "./AboutSection";

test("renders the headline, subtitle, accented lead, paragraph, and View my work action", () => {
  const { container } = render(<MemoryRouter><AboutSection /></MemoryRouter>);
  expect(screen.getByRole("heading", { level: 2, name: ABOUT_HEADING })).toBeVisible();
  expect(screen.getByText(ABOUT_SUBTITLE)).toBeVisible();
  expect(screen.queryByText(/01\s*\/\s*about/i)).toBeNull();

  const lead = container.querySelector(".about-lead");
  expect(lead).not.toBeNull();
  expect(lead).toHaveTextContent(
    "I design and optimize high-throughput systems that turn chaotic distributed data into trusted, production-ready infrastructure.",
  );
  const highlights = Array.from(lead!.querySelectorAll(".about-highlight"), node => node.textContent);
  expect(highlights).toEqual(["high-throughput systems", "trusted, production-ready infrastructure."]);

  const narrative = container.querySelector(".about-narrative")!;
  expect(ABOUT_PARAGRAPHS).toHaveLength(1);
  for (const paragraph of ABOUT_PARAGRAPHS) {
    expect(within(narrative as HTMLElement).getByText(paragraph)).toBeVisible();
  }

  expect(container.querySelector(".about-pillar")).toBeNull();
  const cta = screen.getByRole("link", { name: ABOUT_CTA.label });
  expect(cta).toHaveAttribute("href", ABOUT_CTA.href);
});

test("renders the engineering principles panel with all four icon-led principles in order", () => {
  render(<MemoryRouter><AboutSection /></MemoryRouter>);
  const aside = screen.getByRole("complementary", { name: ENGINEERING_PRINCIPLES_HEADING });
  expect(within(aside).getByRole("heading", { level: 3, name: ENGINEERING_PRINCIPLES_HEADING })).toBeVisible();
  expect(aside.querySelector(".principles-intro")).toBeNull();

  const items = within(aside).getAllByRole("listitem");
  expect(items).toHaveLength(ENGINEERING_PRINCIPLES.length);

  items.forEach((item, index) => {
    const principle = ENGINEERING_PRINCIPLES[index];
    expect(within(item).getByRole("heading", { level: 4, name: principle.title })).toBeVisible();
    expect(within(item).getByText(principle.text)).toBeVisible();
    const icon = item.querySelector("svg");
    expect(icon).not.toBeNull();
    expect(icon).toHaveAttribute("aria-hidden", "true");
  });
});

test("keeps a transparent section wrapper so the original site background remains visible", () => {
  const { container } = render(<MemoryRouter><AboutSection /></MemoryRouter>);
  const root = container.firstElementChild as HTMLElement;
  expect(getComputedStyle(root).backgroundColor).toMatch(/^(?:|transparent|rgba\(0,\s*0,\s*0,\s*0\))$/);
  expect(getComputedStyle(root).backgroundImage).toMatch(/^(?:|none)$/);
});
