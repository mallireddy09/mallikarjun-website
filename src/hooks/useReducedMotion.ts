import { createContext, useContext } from "react";
import useMediaQuery from "@mui/material/useMediaQuery";

export const MotionPaused = createContext(false);

export default function useReducedMotion() {
  const paused = useContext(MotionPaused);
  const system = useMediaQuery("(prefers-reduced-motion: reduce)", { defaultMatches: true });
  return paused || system;
}
