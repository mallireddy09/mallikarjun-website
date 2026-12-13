export const initSkillSphere = (paused = false) => {
  const DOT_RADIUS = 64, SCALE = 1.1, MIN_SPEED = 0.0007, MOUSE_SPEED = 0.05;
  const svgs = document.getElementById("svg-container");
  const canvasElement = document.getElementById("myCanvas");
  if (!svgs || !(canvasElement instanceof HTMLCanvasElement)) return () => {};
  const canvas = canvasElement;
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  const ctx = context;

  const logos = [...svgs.children].map(svg => {
    const first = svg.children[0];
    const group = first?.tagName === "g" ? first : null;
    const baseFill = group?.getAttribute("fill") ?? "#FFF";
    return [...(group ?? svg).children].map(el => ({
      color: el.getAttribute("fill") ?? baseFill,
      path: new Path2D(el.getAttribute("d") ?? ""),
    }));
  });

  const SAMPLES = logos.length;
  const PHI = Math.PI * (3 - Math.sqrt(5));
  let width = 0, height = 0, perspective = 0, centerX = 0, centerY = 0, globeRadius = 0, scaleFactor = 0, alphaFactor = 0;
  let rafId: number | null = null, slowDownTimer: number | undefined, disposed = false, mouseMoving = false;
  const cx = Math.cos(MIN_SPEED), sx = Math.sin(MIN_SPEED);
  let VY = MIN_SPEED, VZ = MIN_SPEED;
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const rect = canvas.getBoundingClientRect();
  let isInView = rect.bottom > 0 && rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth;
  const canAnimate = () => !paused && !disposed && isInView && !document.hidden && !motionPreference.matches;
  const clearSlowDownTimer = () => { window.clearTimeout(slowDownTimer); slowDownTimer = undefined; };

  function resizeCanvas() {
    width = Math.max(1, Math.floor(canvas.clientWidth || canvas.offsetWidth));
    height = Math.max(1, Math.floor(canvas.clientHeight || canvas.offsetHeight));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    perspective = width * (window.innerWidth > 768 ? 0.8 : 1.2);
    centerX = width * 0.5;
    centerY = height * 0.5;
    globeRadius = Math.min(width, height) / 3.2;
    scaleFactor = (SCALE * width) / 1920;
    alphaFactor = (3 * globeRadius) / width;
  }
  resizeCanvas();

  const dots = logos.map((paths, i) => {
    const y = SAMPLES > 1 ? 1 - (i / (SAMPLES - 1)) * 2 : 0;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = PHI * i;
    return { paths, x: Math.cos(theta) * radius, y, z: Math.sin(theta) * radius, scaleProjected: 0 };
  });

  function drawFrame(animate: boolean) {
    if (disposed) return;
    ctx.clearRect(0, 0, width, height);
    dots.sort((a, b) => a.scaleProjected - b.scaleProjected);
    const cy = Math.cos(VY), sy = Math.sin(VY), cz = Math.cos(VZ), sz = Math.sin(VZ);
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
      const x = dot.x * globeRadius * sp + centerX - offset;
      const y = dot.y * globeRadius * sp + centerY - offset;
      ctx.save();
      ctx.globalAlpha = Math.abs(1 - dot.z * alphaFactor);
      ctx.translate(x, y);
      ctx.scale(drawScale, drawScale);
      for (const { color, path } of dot.paths) {
        ctx.fillStyle = color;
        ctx.fill(path);
      }
      ctx.restore();
    }
  }

  function render() {
    rafId = null;
    if (!canAnimate()) return;
    drawFrame(true);
    rafId = window.requestAnimationFrame(render);
  }

  function idleSpeed(speed: number) {
    return speed < 0 ? -MIN_SPEED : MIN_SPEED;
  }

  function decelerate(speed: number) {
    const next = speed / 1.3;
    return Math.abs(next) <= MIN_SPEED ? idleSpeed(speed) : next;
  }

  function pause() {
    if (rafId !== null) window.cancelAnimationFrame(rafId);
    rafId = null;
    clearSlowDownTimer();
    mouseMoving = false;
    VY = idleSpeed(VY);
    VZ = idleSpeed(VZ);
  }

  function syncAnimation() {
    if (disposed) return;
    if (canAnimate()) { if (rafId === null) render(); }
    else { pause(); if (!document.hidden) drawFrame(false); }
  }

  function slowDownSpin() {
    slowDownTimer = undefined;
    if (mouseMoving || !canAnimate()) return;
    VZ = decelerate(VZ);
    VY = decelerate(VY);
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
