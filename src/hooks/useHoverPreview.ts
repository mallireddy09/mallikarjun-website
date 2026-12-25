import { useCallback, useEffect, useRef, useState } from "react";
import { HOVER_PREVIEW_QUERY } from "../styles/media";
import useMediaQuery from "./useMediaQuery";

export default function useHoverPreview({
  openDelay = 180,
  closeDelay = 150,
  disabled = false,
}: {
  openDelay?: number;
  closeDelay?: number;
  disabled?: boolean;
} = {}) {
  const [open, setOpen] = useState(false);
  const canHover = useMediaQuery(HOVER_PREVIEW_QUERY);
  const enterTimer = useRef<number | undefined>(undefined);
  const leaveTimer = useRef<number | undefined>(undefined);

  const clearTimers = useCallback(() => {
    window.clearTimeout(enterTimer.current);
    window.clearTimeout(leaveTimer.current);
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const cancelLeave = useCallback(() => {
    window.clearTimeout(leaveTimer.current);
  }, []);

  const scheduleOpen = useCallback(() => {
    if (disabled || !canHover) return;
    clearTimers();
    enterTimer.current = window.setTimeout(() => setOpen(true), openDelay);
  }, [canHover, clearTimers, disabled, openDelay]);

  const scheduleClose = useCallback(() => {
    if (!canHover) return;
    clearTimers();
    leaveTimer.current = window.setTimeout(() => setOpen(false), closeDelay);
  }, [canHover, clearTimers, closeDelay]);

  return { open, setOpen, canHover, clearTimers, cancelLeave, scheduleOpen, scheduleClose };
}
