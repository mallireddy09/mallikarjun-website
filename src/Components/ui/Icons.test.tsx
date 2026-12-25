import { render } from "@testing-library/react";
import {
  ArrowBackIcon, ArrowRightIcon, ArrowUpRightIcon, CheckIcon, ClockIcon, CloseIcon,
  CopyIcon, DownloadIcon, LayoutInterfaceIcon, MenuIcon, MoonIcon,
  PulseIcon, ResilienceIcon, ShieldIcon, SkillSymbolIcon, SunIcon,
} from "./Icons";
import type { SkillSymbol } from "../../types/portfolio";

const ICONS = [
  SunIcon, MoonIcon, MenuIcon, CloseIcon, DownloadIcon,
  ArrowBackIcon, ArrowRightIcon, ArrowUpRightIcon, CopyIcon, CheckIcon, ClockIcon,
  ShieldIcon, ResilienceIcon, PulseIcon, LayoutInterfaceIcon,
];

const SKILL_SYMBOLS: SkillSymbol[] = [
  "code", "stream", "workflow", "database", "pulse", "cloud", "quality", "governance",
];

test("every UI icon renders a hidden 24x24 SVG with consistent semantics", () => {
  for (const IconComponent of ICONS) {
    const { container, unmount } = render(<IconComponent />);
    const svg = container.querySelector("svg");
    expect(svg).not.toBeNull();
    expect(svg).toHaveAttribute("viewBox", "0 0 24 24");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("focusable", "false");
    unmount();
  }
  for (const symbol of SKILL_SYMBOLS) {
    const { container, unmount } = render(<SkillSymbolIcon name={symbol} />);
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("viewBox", "0 0 24 24");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    unmount();
  }
});
