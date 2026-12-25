import { useRef, useState } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";
import HoverPopover, { clampPopoverCoordinates } from "./HoverPopover";

test("clamps popover coordinates inside all viewport edges including near-bottom anchors", () => {
  expect(clampPopoverCoordinates(
    { left: 0, top: 20, right: 80, bottom: 56, width: 80 },
    { width: 280, height: 180 },
    { width: 390, height: 800 },
  )).toEqual({ left: 16, top: 64 });

  expect(clampPopoverCoordinates(
    { left: 320, top: 500, right: 380, bottom: 540, width: 60 },
    { width: 240, height: 160 },
    { width: 390, height: 800 },
  )).toEqual({ left: 134, top: 332 });

  expect(clampPopoverCoordinates(
    { left: 100, top: 820, right: 160, bottom: 860, width: 60 },
    { width: 240, height: 200 },
    { width: 800, height: 800 },
  )).toEqual({ left: 16, top: 584 });
});

test("positions anchored popovers via anchorEl and updates region popovers on window resize", () => {
  const originalWidth = Object.getOwnPropertyDescriptor(window, "innerWidth");
  const originalHeight = Object.getOwnPropertyDescriptor(window, "innerHeight");
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 1000 });
  Object.defineProperty(window, "innerHeight", { configurable: true, value: 800 });

  try {
    function AnchorHarness() {
      const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
      return <>
        <button ref={setAnchor} type="button">Anchor</button>
        <HoverPopover id="anchored-tip" open={Boolean(anchor)} anchorEl={anchor}>
          <span>Anchored body</span>
        </HoverPopover>
      </>;
    }
    const { rerender } = render(<AnchorHarness />);
    const tip = screen.getByRole("tooltip");
    expect(tip).toHaveAttribute("id", "anchored-tip");
    expect(tip).toHaveTextContent("Anchored body");
    expect(tip.style.visibility).toBe("visible");

    rerender(
      <HoverPopover open region={{ left: 40, top: 80, width: 300, height: 200 }} placement="top-end">
        <span>Region body</span>
      </HoverPopover>,
    );
    const regionTip = screen.getByRole("tooltip");
    expect(regionTip.style.bottom).toBe("520px");
    expect(regionTip.style.right).toBe("660px");

    Object.defineProperty(window, "innerWidth", { configurable: true, value: 1200 });
    Object.defineProperty(window, "innerHeight", { configurable: true, value: 900 });
    act(() => { fireEvent(window, new Event("resize")); });
    expect(regionTip.style.bottom).toBe("620px");
    expect(regionTip.style.right).toBe("860px");
  } finally {
    if (originalWidth) Object.defineProperty(window, "innerWidth", originalWidth);
    if (originalHeight) Object.defineProperty(window, "innerHeight", originalHeight);
  }
});

test("dismisses on Escape and outside clicks while ignoring clicks inside trigger or popover", () => {
  const onClose = vi.fn();
  function Harness() {
    const [open, setOpen] = useState(true);
    const triggerRef = useRef<HTMLButtonElement>(null);
    return <>
      <button ref={triggerRef} type="button">Trigger</button>
      <button type="button">Outside</button>
      <HoverPopover
        open={open}
        region={{ left: 40, top: 40, width: 300, height: 200 }}
        clickAwayIgnoreRef={triggerRef}
        onClose={reason => { onClose(reason); setOpen(false); }}
      >
        <span>Preview body</span>
      </HoverPopover>
    </>;
  }

  const { rerender } = render(<Harness />);
  expect(screen.getByRole("tooltip")).toHaveTextContent("Preview body");

  fireEvent.pointerDown(screen.getByRole("button", { name: "Trigger" }));
  expect(onClose).not.toHaveBeenCalled();

  fireEvent.pointerDown(screen.getByText("Preview body"));
  expect(onClose).not.toHaveBeenCalled();

  fireEvent.pointerDown(screen.getByRole("button", { name: "Outside" }));
  expect(onClose).toHaveBeenCalledWith("clickaway");
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

  rerender(<HoverPopover open region={{ left: 40, top: 40, width: 300, height: 200 }} onClose={onClose}><span>Esc test</span></HoverPopover>);
  fireEvent.keyDown(document, { key: "Escape" });
  expect(onClose).toHaveBeenCalledWith("escape");
});
