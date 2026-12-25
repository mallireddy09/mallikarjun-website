import { readFileSync } from "node:fs";
import { fireEvent, render, screen, within } from "@testing-library/react";
import CredentialsSection from "./CredentialsSection";

describe("CredentialsSection", () => {
  test("combines Certifications and Education under a single Credentials heading", () => {
    render(<CredentialsSection />);
    expect(screen.getByRole("heading", { name: "Credentials", level: 2 })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Certifications", level: 3 })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Education", level: 3 })).toBeVisible();
    expect(screen.getByRole("list", { name: "Certificates" })).toBeVisible();
    expect(screen.getByRole("list", { name: "Schools" })).toBeVisible();
  });

  test("shows the first 4 certifications initially and reveals the remaining 3 in exact order on Show more", () => {
    render(<CredentialsSection />);
    const gallery = within(screen.getByRole("list", { name: "Certificates" }));

    expect(gallery.getAllByRole("listitem")).toHaveLength(4);
    expect(gallery.getAllByRole("heading", { level: 4 }).map(h => h.textContent)).toEqual([
      "Professional Data Engineer",
      "Fabric Data Engineer Associate",
      "Data Engineer Associate",
      "Fabric Analytics Engineer Associate",
    ]);

    const toggle = screen.getByRole("button", { name: "Show more (3)" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText(/Python Developer Path/i)).toBeNull();

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(toggle).toHaveTextContent("Show less");

    const allCards = gallery.getAllByRole("listitem");
    expect(allCards).toHaveLength(7);
    expect(gallery.getAllByRole("heading", { level: 4 }).map(h => h.textContent)).toEqual([
      "Professional Data Engineer",
      "Fabric Data Engineer Associate",
      "Data Engineer Associate",
      "Fabric Analytics Engineer Associate",
      "Google Advanced Data Analytics Professional Certificate",
      "Google Data Analytics Professional Certificate",
      "Google AI Professional Certificate",
    ]);
    expect(screen.queryByText(/Python Developer Path|MongoDB/i)).toBeNull();

    const extraDates = allCards.slice(4).map(card => {
      const time = card.querySelector("time")!;
      return { text: time.textContent, datetime: time.getAttribute("datetime") };
    });
    expect(extraDates).toEqual([
      { text: "Nov 2024", datetime: "2024-11-16" },
      { text: "Nov 2024", datetime: "2024-11-16" },
      { text: "Mar 2026", datetime: "2026-03-01" },
    ]);

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(gallery.getAllByRole("listitem")).toHaveLength(4);
  });

  test("preserves Education school links, degree headings, dates, and GPAs", () => {
    render(<CredentialsSection />);
    const schools = within(screen.getByRole("list", { name: "Schools" }));
    expect(schools.getAllByRole("listitem")).toHaveLength(2);
    expect(schools.getByRole("heading", { name: "Master of Science in Data Science", level: 5 })).toBeVisible();
    expect(schools.getByText("Aug 2023 – Jan 2025")).toBeVisible();
    expect(schools.getByText("GPA 3.86/4.0")).toBeVisible();
    expect(schools.getByRole("heading", { name: "Bachelor of Technology in Computer Science and Engineering", level: 5 })).toBeVisible();
    expect(schools.getByText("Jun 2018 – Apr 2022")).toBeVisible();
    expect(schools.getByText("GPA 3.6/4.0")).toBeVisible();
  });

  test("Fabric Data Engineer certificate uses the updated landscape PNG and WebP thumbnail", () => {
    const full = readFileSync("src/img/certification/fabric_de.png");
    expect(full.toString("ascii", 1, 4)).toBe("PNG");
    expect([full.readUInt32BE(16), full.readUInt32BE(20)]).toEqual([1024, 581]);

    const thumb = readFileSync("src/img/certification/fabric_de-thumb.webp");
    expect(thumb.toString("ascii", 0, 4)).toBe("RIFF");
    expect(thumb.toString("ascii", 8, 12)).toBe("WEBP");
  });
});
