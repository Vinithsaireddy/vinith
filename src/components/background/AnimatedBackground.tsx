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
      nextShooting = 8 + Math.random() * 12;
    let stars: {
      x: number;
      y: number;
      r: number;
      a: number;
      phase: number;
      period: number;
      layer: number;
    }[] = [];
    let shooting: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      duration: number;
      trail: number;
    } | null = null;
    const pointer = { x: 0, y: 0 },
      smooth = { x: 0, y: 0 };
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    function resize() {
      width = innerWidth;
      height = innerHeight;
      const dpr = Math.min(devicePixelRatio, 2);
      element.width = width * dpr;
      element.height = height * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = width < 640 ? 30 : width < 1024 ? 60 : 100;
      element.dataset.starCount = String(count);
      stars = Array.from({ length: count }, (_, i) => {
        const layer = i % 3;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r:
            layer === 0
              ? 0.25 + Math.random() * 0.15
              : layer === 1
                ? 0.4 + Math.random() * 0.35
                : 0.75 + Math.random() * 0.25,
          a:
            layer === 0
              ? 0.1 + Math.random() * 0.2
              : layer === 1
                ? 0.2 + Math.random() * 0.3
                : 0.3 + Math.random() * 0.35,
          phase: Math.random() * Math.PI * 2,
          period: 4 + Math.random() * 8,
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
        const amount = [2, 4, 8][star.layer];
        const twinkle = paused
          ? 1
          : 0.78 +
            0.22 * Math.sin((time * Math.PI * 2) / star.period + star.phase);
        const drift = paused
          ? 0
          : Math.sin(time / (35 + star.layer * 12) + star.phase) * 2;
        ctx.fillStyle = `rgba(230,233,240,${star.a * twinkle})`;
        ctx.beginPath();
        ctx.arc(
          star.x + smooth.x * amount,
          star.y + smooth.y * amount + drift,
          star.r,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      if (!paused && time >= nextShooting && !shooting) {
        const fromTop = Math.random() > 0.5;
        const duration = 0.8 + Math.random() * 0.7;
        const x = fromTop ? Math.random() * width : width + 20,
          y = fromTop ? -20 : Math.random() * height * 0.5;
        shooting = {
          x,
          y,
          vx: -(width * 0.5 + 120) / duration,
          vy: (height * 0.6 + 80) / duration,
          life: 0,
          duration,
          trail: 60 + Math.random() * 100,
        };
        nextShooting = time + 8 + Math.random() * 12;
      }
      if (shooting && !paused) {
        shooting.life += dt;
        const s = shooting,
          p = s.life / s.duration;
        if (p >= 1) {
          shooting = null;
          return;
        }
        const x = s.x + s.vx * s.life,
          y = s.y + s.vy * s.life,
          len = Math.hypot(s.vx, s.vy),
          tx = x - (s.vx / len) * s.trail,
          ty = y - (s.vy / len) * s.trail;
        const opacity = Math.sin(p * Math.PI) * 0.6;
        const gradient = ctx.createLinearGradient(tx, ty, x, y);
        gradient.addColorStop(0, "rgba(230,233,240,0)");
        gradient.addColorStop(1, `rgba(245,245,250,${opacity})`);
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.fillStyle = `rgba(255,255,255,${opacity})`;
        ctx.beginPath();
        ctx.arc(x, y, 1, 0, Math.PI * 2);
        ctx.fill();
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
