import { render } from "@testing-library/react";
import StageReveal from "./StageReveal";

test("text renders exactly once whether or not it animates", () => {
  const text = "Bring application events, database changes, and messages into a dependable ingestion layer.";
  for (const animate of [false, true]) {
    const { container, unmount } = render(<StageReveal text={text} animate={animate} />);
    expect(container.textContent).toBe(text);
    expect(container.querySelectorAll("[aria-hidden]")).toHaveLength(0);
    unmount();
  }
});

test("animation timing is passed to CSS and only enabled on request", () => {
  const { container, rerender } = render(<StageReveal text="Spark" animate={false} duration={300} delay={200} />);
  const reveal = () => container.querySelector<HTMLElement>(".stage-reveal")!;
  expect(reveal()).not.toHaveAttribute("data-animate");
  rerender(<StageReveal text="Spark" animate duration={300} delay={200} />);
  expect(reveal()).toHaveAttribute("data-animate", "true");
  expect(reveal().style.getPropertyValue("--reveal-duration")).toBe("300ms");
  expect(reveal().style.getPropertyValue("--reveal-delay")).toBe("200ms");
});
