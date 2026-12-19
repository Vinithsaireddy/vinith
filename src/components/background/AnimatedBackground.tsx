import { useEffect, useRef } from "react";
// Original Canvas implementation, informed by Aceternity's starfield reference.
// One canvas persists across sections. No images, WebGL, or React frame updates.
export function AnimatedBackground({ paused }: { paused: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current!;
    const ctx = element.getContext("2d");
    if (!ctx) return;
    let width = 0,
      height = 0,
      raf = 0,
      last = 0,
      time = 0,
      shootingTotal = 0,
      nextShooting = 1.2 + Math.random() * 1.6;
    let stars: {
      x: number;
      y: number;
      r: number;
      a: number;
      phase: number;
      period: number;
      layer: number;
    }[] = [];
    let shootings: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      duration: number;
      trail: number;
    }[] = [];
    const pointer = { x: 0, y: 0 },
      smooth = { x: 0, y: 0 };
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    function spawnShooting() {
      const fromTop = Math.random() > 0.35;
      const duration = 0.85 + Math.random() * 0.65;
      const x = fromTop ? width * (0.2 + Math.random() * 0.9) : width + 24;
      const y = fromTop ? -24 : Math.random() * height * 0.45;
      shootings.push({
        x,
        y,
        vx: -(width * 0.45 + 140 + Math.random() * 120) / duration,
        vy: (height * 0.55 + 90 + Math.random() * 90) / duration,
        life: 0,
        duration,
        trail: 95 + Math.random() * 125,
      });
      shootingTotal += 1;
      element.dataset.shootingCount = String(shootingTotal);
    }
    function resize() {
      width = innerWidth;
      height = innerHeight;
      const dpr = Math.min(devicePixelRatio, 2);
      element.width = width * dpr;
      element.height = height * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = width < 640 ? 85 : width < 1024 ? 160 : 240;
      element.dataset.starCount = String(count);
      element.dataset.shootingCount = String(shootingTotal);
      stars = Array.from({ length: count }, (_, i) => {
        const layer = i % 3;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r:
            layer === 0
              ? 0.45 + Math.random() * 0.25
              : layer === 1
                ? 0.75 + Math.random() * 0.4
                : 1.15 + Math.random() * 0.5,
          a:
            layer === 0
              ? 0.18 + Math.random() * 0.25
              : layer === 1
                ? 0.34 + Math.random() * 0.32
                : 0.52 + Math.random() * 0.38,
          phase: Math.random() * Math.PI * 2,
          period: 3.5 + Math.random() * 7.5,
          layer,
        };
      });
      draw(0);
    }
    function draw(dt: number) {
      if (!ctx) return;
      time += dt;
      ctx.clearRect(0, 0, width, height);
      smooth.x += (pointer.x - smooth.x) * Math.min(1, dt * 2);
      smooth.y += (pointer.y - smooth.y) * Math.min(1, dt * 2);
      for (const star of stars) {
        const amount = [2, 5, 10][star.layer];
        const twinkle = paused
          ? 1
          : 0.68 +
            0.32 * Math.sin((time * Math.PI * 2) / star.period + star.phase);
        const drift = paused
          ? 0
          : Math.sin(time / (32 + star.layer * 12) + star.phase) * 2.5;
        const sx = star.x + smooth.x * amount;
        const sy = star.y + smooth.y * amount + drift;
        const alpha = star.a * twinkle;
        if (star.layer === 2 && star.a > 0.76) {
          ctx.fillStyle = `rgba(240,244,255,${alpha * 0.16})`;
          ctx.beginPath();
          ctx.arc(sx, sy, star.r * 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = `rgba(235,238,245,${alpha})`;
        ctx.beginPath();
        ctx.arc(sx, sy, star.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!paused && time >= nextShooting && shootings.length < 3) {
        spawnShooting();
        nextShooting =
          time +
          (Math.random() < 0.2
            ? 0.45 + Math.random() * 0.5
            : 2.8 + Math.random() * 3.2);
      }
      if (!paused && shootings.length > 0) {
        const active: typeof shootings = [];
        ctx.lineCap = "round";
        for (const s of shootings) {
          s.life += dt;
          const p = s.life / s.duration;
          if (p >= 1) continue;
          active.push(s);
          const x = s.x + s.vx * s.life,
            y = s.y + s.vy * s.life,
            len = Math.hypot(s.vx, s.vy),
            tx = x - (s.vx / len) * s.trail,
            ty = y - (s.vy / len) * s.trail;
          const opacity = Math.sin(p * Math.PI) * 0.9;
          const gradient = ctx.createLinearGradient(tx, ty, x, y);
          gradient.addColorStop(0, "rgba(230,234,242,0)");
          gradient.addColorStop(0.65, `rgba(238,241,248,${opacity * 0.42})`);
          gradient.addColorStop(1, `rgba(255,255,255,${opacity})`);
          ctx.strokeStyle = gradient;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(x, y);
          ctx.stroke();
          ctx.fillStyle = `rgba(240,244,255,${opacity * 0.28})`;
          ctx.beginPath();
          ctx.arc(x, y, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(255,255,255,${opacity})`;
          ctx.beginPath();
          ctx.arc(x, y, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
        shootings = active;
      }
    }
    function frame(now: number) {
      if (document.hidden || paused) return;
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      if (now - last >= 32) {
        draw(dt);
        last = now;
      }
      raf = requestAnimationFrame(frame);
    }
    function visibility() {
      cancelAnimationFrame(raf);
      last = 0;
      if (!document.hidden && !paused) raf = requestAnimationFrame(frame);
    }
    function move(e: PointerEvent) {
      if (fine.matches && !paused) {
        pointer.x = (e.clientX / width - 0.5) * 2;
        pointer.y = (e.clientY / height - 0.5) * 2;
      }
    }
    resize();
    visibility();
    addEventListener("resize", resize);
    addEventListener("pointermove", move, { passive: true });
    document.addEventListener("visibilitychange", visibility);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [paused]);
  return (
    <div className="animated-background" aria-hidden="true">
      <div className="ambient" />
      <canvas ref={canvas} />
      <div className="vignette" />
    </div>
  );
}
