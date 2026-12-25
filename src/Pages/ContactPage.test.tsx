import { vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import ContactPage from "./ContactPage";
import { PROFILE } from "../data/profile";

afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });

test("contact shows the email address beside copy without Say hello or an expandable form", () => {
  const { container } = render(<ContactPage />);
  const heading = screen.getByRole("heading", { level: 2, name: "Let’s build something useful" });
  expect(heading.querySelector("br")).toBeNull();
  const subtitle = screen.getByText("Have a data challenge, an idea, or a good question? Let’s talk.");
  expect(subtitle.querySelector("br")).toBeNull();
  expect(screen.queryByRole("link", { name: /say hello/i })).toBeNull();
  const emailLink = screen.getByRole("link", { name: PROFILE.email });
  expect(emailLink).toHaveAttribute("href", `mailto:${PROFILE.email}`);
  expect(emailLink.nextElementSibling).toBe(screen.getByRole("button", { name: "Copy email" }));
  expect(container.querySelector("details")).toBeNull();
  expect(container.querySelector("form")).toBeNull();
  expect(screen.getByRole("status")).toBeEmptyDOMElement();
  expect(screen.getByRole("status")).toHaveClass("visually-hidden");
});

test("copy email reports success", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  render(<ContactPage />);
  const copyButton = screen.getByRole("button", { name: "Copy email" });
  expect(copyButton).toHaveAttribute("title", "Copy email");
  fireEvent.click(copyButton);
  expect(writeText).toHaveBeenCalledWith(PROFILE.email);
  expect(await screen.findByRole("button", { name: "Email copied" })).toHaveAttribute("title", "Email copied");
  expect(screen.getByRole("status")).toHaveTextContent("Email address copied to clipboard.");
});

test("clipboard failure shows a usable email address", async () => {
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: vi.fn().mockRejectedValue(new Error("denied")) } });
  render(<ContactPage />);
  fireEvent.click(screen.getByRole("button", { name: "Copy email" }));
  expect(await screen.findByText(`You can email me at ${PROFILE.email}`)).toBeInTheDocument();
  expect(screen.getByRole("status")).not.toHaveClass("visually-hidden");
  expect(screen.getByRole("button", { name: "Copy email" })).toHaveAttribute("title", "Copy email");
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

test("contact orders GitHub, LinkedIn, X, and then a labeled Resume logo link", () => {
  const { container } = render(<ContactPage />);

  const linkNames = Array.from(
    container.querySelectorAll<HTMLAnchorElement>(".contact-links a"),
    link => link.getAttribute("aria-label") ?? link.textContent,
  );
  expect(linkNames).toEqual(["GitHub", "LinkedIn", "X (Twitter)", "Resume"]);

  const resume = screen.getByRole("link", { name: "Resume" });
  expect(resume).toHaveAttribute("href", PROFILE.resume);
  expect(resume).toHaveTextContent(/^Resume$/);
  expect(resume.querySelector("img")).toHaveAttribute("src", expect.stringMatching(/resume-clear-3d\.webp$/));

  for (const [label, href, logo] of [
    ["GitHub", PROFILE.github, /github-clear-3d\.webp$/],
    ["LinkedIn", PROFILE.linkedin, /linkedin-brand-3d\.webp$/],
    ["X (Twitter)", PROFILE.twitter, /x-brand-3d\.webp$/],
  ] as const) {
    const link = screen.getByRole("link", { name: label });
    expect(link).toHaveAttribute("href", href);
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link).toHaveTextContent(/^$/);
    expect(link.querySelector("img")).toHaveAttribute("src", expect.stringMatching(logo));
  }
});

test("contact Resume link navigates inside the router without a full page reload", () => {
  function LocationDisplay() {
    const { pathname } = useLocation();
    return <output aria-label="Current path">{pathname}</output>;
  }
  render(
    <MemoryRouter initialEntries={["/"]}>
      <ContactPage />
      <LocationDisplay />
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByRole("link", { name: "Resume" }));
  expect(screen.getByLabelText("Current path")).toHaveTextContent(PROFILE.resume);
});
