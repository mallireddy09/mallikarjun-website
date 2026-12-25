import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import ModalDialog from "./ModalDialog";

function Harness() {
  const [open, setOpen] = useState(false);
  return <>
    <button type="button" onClick={() => setOpen(true)}>Open modal</button>
    <ModalDialog open={open} onClose={() => setOpen(false)} ariaLabelledBy="dlg-title">
      <h2 id="dlg-title">Details</h2>
      <button type="button" data-autofocus onClick={() => setOpen(false)}>Close modal</button>
      <div data-modal-content="" tabIndex={0}>Scrollable body</div>
      <button type="button">Action</button>
    </ModalDialog>
  </>;
}

test("locks body scroll, marks siblings inert, wraps Tab in both directions, closes on Escape, and restores focus", () => {
  const { container } = render(<Harness />);
  const opener = screen.getByRole("button", { name: "Open modal" });
  opener.focus();
  fireEvent.click(opener);

  const dialog = screen.getByRole("dialog", { name: "Details" });
  expect(dialog).toHaveAttribute("aria-modal", "true");
  expect(document.documentElement.style.overflow).toBe("hidden");
  expect(document.body.style.overflow).toBe("hidden");
  expect(container.inert).toBe(true);

  const close = screen.getByRole("button", { name: "Close modal" });
  const body = screen.getByText("Scrollable body");
  const action = screen.getByRole("button", { name: "Action" });
  expect(close).toHaveFocus();

  fireEvent.keyDown(document, { key: "Tab" });
  expect(body).toHaveFocus();
  fireEvent.keyDown(document, { key: "Tab" });
  expect(action).toHaveFocus();
  fireEvent.keyDown(document, { key: "Tab" });
  expect(close).toHaveFocus();
  fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
  expect(action).toHaveFocus();

  fireEvent.keyDown(document, { key: "Escape" });
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(document.documentElement.style.overflow).toBe("");
  expect(document.body.style.overflow).toBe("");
  expect(container.inert).toBe(false);
  expect(opener).toHaveFocus();
});

test("closes on direct backdrop click, ignores internal clicks, and ignores drag-out from dialog to backdrop", () => {
  render(<Harness />);
  fireEvent.click(screen.getByRole("button", { name: "Open modal" }));
  const dialog = screen.getByRole("dialog");
  const backdrop = document.querySelector<HTMLElement>("[data-modal-backdrop]")!;

  fireEvent.mouseDown(dialog);
  fireEvent.click(dialog);
  expect(screen.getByRole("dialog")).toBeInTheDocument();

  fireEvent.mouseDown(dialog);
  fireEvent.click(backdrop);
  expect(screen.getByRole("dialog")).toBeInTheDocument();

  fireEvent.mouseDown(backdrop);
  fireEvent.click(backdrop);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("allows horizontal wheel scroll inside wide nested containers while blocking outside scroll", () => {
  render(
    <ModalDialog open onClose={() => {}} ariaLabelledBy="wide-title">
      <h2 id="wide-title">Table modal</h2>
      <div data-modal-content="">
        <div className="table-scroll" data-testid="wide-table">Wide content</div>
      </div>
    </ModalDialog>,
  );
  const wide = screen.getByTestId("wide-table");
  Object.defineProperty(wide, "scrollWidth", { configurable: true, value: 600 });
  Object.defineProperty(wide, "clientWidth", { configurable: true, value: 300 });

  const horizWheel = new WheelEvent("wheel", { bubbles: true, cancelable: true, deltaX: 40, deltaY: 0 });
  wide.dispatchEvent(horizWheel);
  expect(horizWheel.defaultPrevented).toBe(false);

  const outsideWheel = new WheelEvent("wheel", { bubbles: true, cancelable: true, deltaY: 40 });
  document.body.dispatchEvent(outsideWheel);
  expect(outsideWheel.defaultPrevented).toBe(true);
});

test("compensates body right padding for classic scrollbars while open and restores on close", () => {
  const originalInnerWidth = Object.getOwnPropertyDescriptor(window, "innerWidth");
  const originalClientWidth = Object.getOwnPropertyDescriptor(document.documentElement, "clientWidth");
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 1200 });
  Object.defineProperty(document.documentElement, "clientWidth", { configurable: true, value: 1185 });

  try {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "Open modal" }));
    expect(document.body.style.paddingRight).toBe("15px");

    fireEvent.keyDown(document, { key: "Escape" });
    expect(document.body.style.paddingRight).toBe("");
  } finally {
    if (originalInnerWidth) Object.defineProperty(window, "innerWidth", originalInnerWidth);
    if (originalClientWidth) Object.defineProperty(document.documentElement, "clientWidth", originalClientWidth);
  }
});
