import { render, screen } from "@testing-library/react";
import Title from "./Title";

test("the section title renders its text exactly once", () => {
  const { container } = render(<Title title="Technical Expertise" />);
  expect(screen.getByRole("heading", { level: 2, name: "Technical Expertise" })).toBeInTheDocument();
  expect(container.textContent).toBe("Technical Expertise");
});

test("an optional introduction follows the heading", () => {
  render(<Title title="Featured Projects" intro="Personal and academic work." />);
  expect(screen.getByRole("heading", { level: 2 }).nextElementSibling).toHaveTextContent("Personal and academic work.");
});
