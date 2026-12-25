import { useEffect, useState } from "react";

export default function useMediaQuery(query: string, options: { defaultMatches?: boolean } = {}): boolean {
  const { defaultMatches = false } = options;
  const getMatch = () => (typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia(query).matches
    : defaultMatches);

  const [matches, setMatches] = useState<boolean>(getMatch);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return undefined;
    const media = window.matchMedia(query);
    const update = (event?: MediaQueryListEvent) => setMatches(typeof event?.matches === "boolean" ? event.matches : media.matches);
    update();
    if (typeof media.addEventListener === "function") {
      media.addEventListener("change", update);
      return () => media.removeEventListener("change", update);
    }
    media.addListener?.(update);
    return () => media.removeListener?.(update);
  }, [query]);

  return matches;
}
