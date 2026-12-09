import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import HomePage from "./HomePage";
import { HEADLINE, HERO_SUMMARY, ORGANIZATIONS_SUPPORTED, PROFILE } from "../data/profile";
import { RESUME_FILE_NAME, resumePdf } from "../data/resume";

vi.mock("../Components/LiveDataPipeline", () => ({ default: () => <div>Pipeline</div> }));

test("the hero states the name, the exact headline, and the supporting description once", () => {
  const { container } = render(<HomePage />, { wrapper: MemoryRouter });
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(PROFILE.name);
  const headline = container.querySelector(".hero-headline")!;
  expect(headline.textContent).toBe("Data Engineer | Distributed Systems | Cloud Data Platforms | Applied AI/ML");
  expect(HEADLINE[0]).toBe("Data Engineer");
  expect(container.textContent!.split(HERO_SUMMARY)).toHaveLength(2);
});

test("primary actions explore the work and download the original resume PDF", () => {
  render(<HomePage />, { wrapper: MemoryRouter });
  expect(screen.getByRole("link", { name: "Explore My Work" })).toHaveAttribute("href", "#experience");
  const download = screen.getByRole("link", { name: "Download Résumé" });
  expect(download).toHaveAttribute("href", resumePdf);
  expect(download).toHaveAttribute("download", RESUME_FILE_NAME);
  expect(download).not.toHaveAttribute("target");
});

test("contact links reach email, GitHub, LinkedIn, X, and the resume viewer", () => {
  render(<HomePage />, { wrapper: MemoryRouter });
  expect(screen.getByRole("link", { name: `Email ${PROFILE.email}` })).toHaveAttribute("href", `mailto:${PROFILE.email}`);
  for (const [name, href] of [["GitHub", PROFILE.github], ["LinkedIn", PROFILE.linkedin], ["X (Twitter)", PROFILE.twitter]]) {
    const link = screen.getByRole("link", { name });
    expect(link).toHaveAttribute("href", href);
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  }
  expect(screen.getByRole("link", { name: "View résumé" })).toHaveAttribute("href", PROFILE.resume);
});

test("supported organizations are labeled as supported, not as employers", () => {
  render(<HomePage />, { wrapper: MemoryRouter });
  const list = screen.getByRole("list", { name: "Organizations and platforms supported" });
  expect(within(list).getAllByRole("listitem")).toHaveLength(ORGANIZATIONS_SUPPORTED.length);
  expect(screen.queryByText(/engineering impact at/i)).not.toBeInTheDocument();
});

test("the scroll listener is removed on unmount", () => {
  const remove = vi.spyOn(window, "removeEventListener");
  const { unmount } = render(<HomePage />, { wrapper: MemoryRouter });
  unmount();
  expect(remove).toHaveBeenCalledWith("scroll", expect.any(Function));
  remove.mockRestore();
});
