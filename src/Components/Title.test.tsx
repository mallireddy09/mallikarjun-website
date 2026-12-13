import { render, screen } from "@testing-library/react";
import Title from "./Title";

test("decorative title text is excluded from the heading's accessible name", () => {
  render(<Title title="Skills" span="skills" />);
  const heading = screen.getByRole("heading", { level: 2, name: "Skills" });
  expect(heading).toHaveTextContent(/^Skills$/);
  const decoration = heading.querySelector('[aria-hidden="true"]');
  expect(decoration).toBeVisible();
  expect(decoration).toHaveAttribute("data-underlay", "skills");
});
