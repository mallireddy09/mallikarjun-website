import { render, screen } from "@testing-library/react";
import Title from "./Title";

test("section title renders a clean level-2 heading without decorative underlay", () => {
  render(<Title title="Skills" />);
  const heading = screen.getByRole("heading", { level: 2, name: "Skills" });
  expect(heading).toHaveTextContent(/^Skills$/);
  expect(heading.querySelector('[aria-hidden="true"]')).toBeNull();
});
