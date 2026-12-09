import { useEffect, useLayoutEffect, useRef, useState } from "react";
import usePlaybackEligibility from "./usePlaybackEligibility";

export default function useProjectPlayback(ready = true, smooth = false) {
  const ref = useRef<HTMLDivElement>(null);
  const elapsed = useRef(0);
  const [time, setTime] = useState(0);
  const { eligible, reducedMotion } = usePlaybackEligibility(ref);
  const running = eligible && ready;
  useLayoutEffect(() => {
    if (!running) return;
    let previous = performance.now(), frame = 0;
    const tick = () => { const now = performance.now(); elapsed.current += Math.max(0, now - previous); previous = now; setTime(elapsed.current); };
    const animate = () => { tick(); frame = requestAnimationFrame(animate); };
    const timer = smooth ? undefined : setInterval(tick, 100);
    if (smooth) frame = requestAnimationFrame(animate);
    return () => { clearInterval(timer); cancelAnimationFrame(frame); elapsed.current += Math.max(0, performance.now() - previous); };
  }, [running, smooth]);
  useEffect(() => { if (reducedMotion) { elapsed.current = 0; setTime(0); } }, [reducedMotion]);
  return { ref, running, time: reducedMotion ? 0 : time };
}
