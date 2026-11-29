export const initSkillSphere = () => {
  const DOT_RADIUS = 64, SCALE = 1.1, MIN_SPEED = 0.0007, MOUSE_SPEED = 0.05;
  const svgs = document.getElementById("svg-container");
  const canvasElement = document.getElementById("myCanvas");
  if (!svgs || !(canvasElement instanceof HTMLCanvasElement)) return () => {};
  const canvas = canvasElement;
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  const COLORS: string[][] = [];
  const PATHS = [...svgs.children].map((svg, i) => {
    const first = svg.children[0];
    const root = first?.tagName === "g" ? first : svg;
    const baseFill = first?.tagName === "g" ? (first.getAttribute("fill") ?? "#FFF") : "#FFF";
    COLORS[i] = [...root.children].map(el => el.getAttribute("fill") ?? baseFill);
    return [...root.children].map(el => new Path2D(el.getAttribute("d") ?? ""));
  });

  const SAMPLES = PATHS.length;
  const PHI = Math.PI * (3 - Math.sqrt(5));
  let width = 0, height = 0, perspective = 0, centerX = 0, centerY = 0, globeRadius = 0, scaleFactor = 0, alphaFactor = 0;
  let rafId: number | null = null, slowDownTimer: number | undefined, disposed = false, mouseMoving = false;
  let VX = MIN_SPEED, VY = MIN_SPEED, VZ = MIN_SPEED;
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const rect = canvas.getBoundingClientRect();
  let isInView = rect.bottom > 0 && rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth;
  const canAnimate = () => !disposed && isInView && !document.hidden && !motionPreference.matches;
  const clearSlowDownTimer = () => { window.clearTimeout(slowDownTimer); slowDownTimer = undefined; };

  function resizeCanvas() {
    width = Math.max(1, Math.floor(canvas.clientWidth || canvas.offsetWidth));
    height = Math.max(1, Math.floor(canvas.clientHeight || canvas.offsetHeight));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    perspective = width * (window.innerWidth > 768 ? 0.8 : 1.2);
    centerX = width * 0.5;
    centerY = height * 0.5;
    globeRadius = Math.min(width, height) / 3.2;
    scaleFactor = (SCALE * width) / 1920;
    alphaFactor = (3 * globeRadius) / width;
  }
  resizeCanvas();

  const dots = PATHS.map((paths, i) => {
    const y = SAMPLES > 1 ? 1 - (i / (SAMPLES - 1)) * 2 : 0;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = PHI * i;
    return { colors: COLORS[i], paths, x: Math.cos(theta) * radius, y, z: Math.sin(theta) * radius, xProjected: 0, yProjected: 0, scaleProjected: 0 };
  });

  function drawFrame(animate: boolean) {
    if (disposed) return;
    ctx!.clearRect(0, 0, width, height);
    dots.sort((a, b) => a.scaleProjected - b.scaleProjected);
    const cx = Math.cos(VX), sx = Math.sin(VX), cy = Math.cos(VY), sy = Math.sin(VY), cz = Math.cos(VZ), sz = Math.sin(VZ);
    for (const dot of dots) {
      if (animate) {
        const x1 = dot.x * cx - dot.y * sx, y1 = dot.x * sx + dot.y * cx;
        const x2 = x1 * cy - dot.z * sy, z2 = x1 * sy + dot.z * cy;
        dot.x = x2;
        dot.y = y1 * cz - z2 * sz;
        dot.z = y1 * sz + z2 * cz;
      }
      const sp = perspective / (perspective + dot.z * globeRadius);
      const drawScale = sp * scaleFactor;
      const offset = DOT_RADIUS * drawScale;
      dot.scaleProjected = sp;
      dot.xProjected = dot.x * globeRadius * sp + centerX - offset;
      dot.yProjected = dot.y * globeRadius * sp + centerY - offset;
      ctx!.save();
      ctx!.globalAlpha = Math.abs(1 - dot.z * alphaFactor);
      ctx!.beginPath();
      ctx!.translate(dot.xProjected, dot.yProjected);
      ctx!.scale(drawScale, drawScale);
      for (let i = 0; i < dot.paths.length; i++) {
        ctx!.fillStyle = dot.colors[i];
        ctx!.fill(dot.paths[i]);
      }
      ctx!.restore();
    }
  }

  function render() {
    rafId = null;
    if (!canAnimate()) return;
    drawFrame(true);
    rafId = window.requestAnimationFrame(render);
  }

  function pause() {
    if (rafId !== null) window.cancelAnimationFrame(rafId);
    rafId = null;
    clearSlowDownTimer();
    mouseMoving = false;
    VY = (Math.sign(VY) || 1) * MIN_SPEED;
    VZ = (Math.sign(VZ) || 1) * MIN_SPEED;
  }

  function syncAnimation() {
    if (disposed) return;
    if (canAnimate()) { if (rafId === null) render(); }
    else { pause(); if (!document.hidden) drawFrame(false); }
  }

  function slowDownSpin() {
    slowDownTimer = undefined;
    if (mouseMoving || !canAnimate()) return;
    VZ = Math.abs(VZ / 1.3) <= MIN_SPEED ? (Math.sign(VZ) || 1) * MIN_SPEED : VZ / 1.3;
    VY = Math.abs(VY / 1.3) <= MIN_SPEED ? (Math.sign(VY) || 1) * MIN_SPEED : VY / 1.3;
    if (Math.abs(VZ) <= MIN_SPEED && Math.abs(VY) <= MIN_SPEED) return;
    slowDownTimer = window.setTimeout(slowDownSpin, 200);
  }

  const onMouseMove = (e: MouseEvent) => {
    if (!canAnimate()) return;
    clearSlowDownTimer();
    mouseMoving = true;
    VY = (MOUSE_SPEED * (e.offsetX - centerX)) / width;
    VZ = (MOUSE_SPEED * (e.offsetY - centerY)) / height;
  };
  const onMouseOut = () => { mouseMoving = false; clearSlowDownTimer(); slowDownSpin(); };
  const onResize = () => { resizeCanvas(); drawFrame(false); };
  const observer = new IntersectionObserver(([entry]) => { isInView = entry.isIntersecting; syncAnimation(); });

  canvas.addEventListener("mousemove", onMouseMove);
  canvas.addEventListener("mouseout", onMouseOut);
  observer.observe(canvas);
  window.addEventListener("resize", onResize);
  document.addEventListener("visibilitychange", syncAnimation);
  motionPreference.addEventListener("change", syncAnimation);
  syncAnimation();

  return () => {
    disposed = true;
    pause();
    observer.disconnect();
    window.removeEventListener("resize", onResize);
    document.removeEventListener("visibilitychange", syncAnimation);
    motionPreference.removeEventListener("change", syncAnimation);
    canvas.removeEventListener("mousemove", onMouseMove);
    canvas.removeEventListener("mouseout", onMouseOut);
  };
};
