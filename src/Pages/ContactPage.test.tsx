import { vi } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import ContactPage from "./ContactPage";
import { PROFILE } from "../data/profile";
import { RESUME_FILE_NAME, resumePdf } from "../data/resume";

afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });

test("contact provides a direct email link without an expandable form", () => {
  const { container } = render(<ContactPage />);
  expect(screen.getByRole("link", { name: "Say hello" })).toHaveAttribute("href", `mailto:${PROFILE.email}`);
  expect(container.querySelector("details")).toBeNull();
  expect(container.querySelector("form")).toBeNull();
});

test("contact lists the visible email, profiles, and resume download with safe link behavior", () => {
  render(<ContactPage />);
  const links = within(screen.getByRole("list", { name: "Contact links" }));
  expect(links.getByRole("link", { name: PROFILE.email })).toHaveAttribute("href", `mailto:${PROFILE.email}`);
  for (const [label, href] of [["LinkedIn", PROFILE.linkedin], ["GitHub", PROFILE.github], ["X", PROFILE.twitter]]) {
    const link = links.getByRole("link", { name: `${label} (opens in a new tab)` });
    expect(link).toHaveAttribute("href", href);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  }
  const resume = links.getByRole("link", { name: "Download résumé (PDF)" });
  expect(resume).toHaveAttribute("href", resumePdf);
  expect(resume).toHaveAttribute("download", RESUME_FILE_NAME);
});

test("copy email reports success", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  render(<ContactPage />);
  fireEvent.click(screen.getByRole("button", { name: "Copy email" }));
  expect(writeText).toHaveBeenCalledWith(PROFILE.email);
  expect(await screen.findByRole("button", { name: "Email copied" })).toBeInTheDocument();
});

test("clipboard failure shows a usable email address", async () => {
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: vi.fn().mockRejectedValue(new Error("denied")) } });
  render(<ContactPage />);
  fireEvent.click(screen.getByRole("button", { name: "Copy email" }));
  expect(await screen.findByText(`You can email me at ${PROFILE.email}`)).toBeInTheDocument();
});

test("copy confirmation resets after ten seconds", async () => {
  vi.useFakeTimers();
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: vi.fn().mockResolvedValue(undefined) } });
  render(<ContactPage />);
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Copy email" })));
  act(() => vi.advanceTimersByTime(9_999));
  expect(screen.getByRole("button", { name: "Email copied" })).toBeInTheDocument();
  act(() => vi.advanceTimersByTime(1));
  expect(screen.getByRole("button", { name: "Copy email" })).toBeInTheDocument();
  expect(screen.getByRole("status", { hidden: true })).toBeEmptyDOMElement();
});

test("copying again restarts the ten-second confirmation", async () => {
  vi.useFakeTimers();
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  render(<ContactPage />);
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Copy email" })));
  act(() => vi.advanceTimersByTime(6_000));
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Email copied" })));
  act(() => vi.advanceTimersByTime(9_999));
  expect(screen.getByRole("button", { name: "Email copied" })).toBeInTheDocument();
  expect(writeText).toHaveBeenCalledTimes(2);
  act(() => vi.advanceTimersByTime(1));
  expect(screen.getByRole("button", { name: "Copy email" })).toBeInTheDocument();
});

test.each([
  [false, true], [true, false], [true, true], [false, false],
])("only the newest clipboard result wins (older success %s, newer success %s)", async (olderSucceeds, newerSucceeds) => {
  vi.useFakeTimers();
  const older = Promise.withResolvers<void>();
  const newer = Promise.withResolvers<void>();
  const writeText = vi.fn().mockReturnValueOnce(older.promise).mockReturnValueOnce(newer.promise);
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  render(<ContactPage />);

  const button = screen.getByRole("button", { name: "Copy email" });
  fireEvent.click(button);
  fireEvent.click(button);
  await act(async () => {
    if (newerSucceeds) newer.resolve();
    else newer.reject(new Error("newer write denied"));
  });
  act(() => vi.advanceTimersByTime(2_000));
  await act(async () => {
    if (olderSucceeds) older.resolve();
    else older.reject(new Error("older write denied"));
  });

  if (newerSucceeds) {
    expect(screen.getByRole("status")).toHaveTextContent("Email address copied to clipboard.");
    act(() => vi.advanceTimersByTime(7_999));
    expect(screen.getByRole("button", { name: "Email copied" })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1));
    expect(screen.getByRole("button", { name: "Copy email" })).toBeInTheDocument();
  } else {
    expect(screen.getByRole("status")).toHaveTextContent(`You can email me at ${PROFILE.email}`);
    expect(screen.getByRole("button", { name: "Copy email" })).toBeInTheDocument();
  }
});

test("unmount cancels the copy confirmation timer", async () => {
  vi.useFakeTimers();
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: vi.fn().mockResolvedValue(undefined) } });
  const { unmount } = render(<ContactPage />);
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Copy email" })));
  expect(vi.getTimerCount()).toBe(1);
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});
