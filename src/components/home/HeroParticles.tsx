"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import type { HeroMotion } from "@/data/hero-slides";

interface P {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  a: number;
}

/**
 * Canvas particle layer: drifting dust (attar), warm bokeh (honey), rain streaks (umbrella), wind streaks (fan).
 * Particles part around the pointer. Stops when off screen or when the visitor prefers reduced motion.
 */
export function HeroParticles({ kind, color }: { kind: HeroMotion; color: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext?.("2d");
    if (!canvas || !ctx || reduce) return;

    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const mouse = { x: -9999, y: -9999 };
    const count = () => Math.round(Math.min(90, (w * h) / 11000));

    const spawn = (anywhere: boolean): P => {
      const x = Math.random() * w;
      const y = anywhere ? Math.random() * h : kind === "rain" ? -20 : kind === "wind" ? Math.random() * h : h + 10;
      if (kind === "rain") return { x, y, vx: -1.2, vy: 7 + Math.random() * 5, r: 10 + Math.random() * 14, a: 0.15 + Math.random() * 0.3 };
      if (kind === "wind") return { x: anywhere ? x : -60, y, vx: 3 + Math.random() * 4, vy: (Math.random() - 0.5) * 0.4, r: 30 + Math.random() * 60, a: 0.08 + Math.random() * 0.22 };
      const big = kind === "honey";
      return { x, y, vx: (Math.random() - 0.5) * 0.3, vy: -(0.15 + Math.random() * 0.45), r: big ? 1.5 + Math.random() * 4 : 0.6 + Math.random() * 1.8, a: big ? 0.1 + Math.random() * 0.35 : 0.2 + Math.random() * 0.6 };
    };

    let ps: P[] = [];
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ps = Array.from({ length: count() }, () => spawn(true));
    };

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 14400) {
          const f = (1 - Math.sqrt(d2) / 120) * 1.6;
          p.x += (dx / 120) * f * 4;
          p.y += (dy / 120) * f * 4;
        }
        p.x += p.vx;
        p.y += p.vy;
        ctx.globalAlpha = p.a;
        if (kind === "rain" || kind === "wind") {
          ctx.lineWidth = kind === "rain" ? 1 : 1.2;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - (kind === "rain" ? p.vx * 2 : p.r), p.y - (kind === "rain" ? p.r : 0));
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          p.x += Math.sin((p.y + i * 40) / 60) * 0.15;
        }
        if (p.y < -20 || p.y > h + 40 || p.x > w + 80 || p.x < -100) ps[i] = spawn(false);
      }
      ctx.globalAlpha = 1;
      if (visible) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };
    const onLeave = () => {
      mouse.x = mouse.y = -9999;
    };
    const host = canvas.parentElement!;
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    const io = new IntersectionObserver(([e]) => {
      const was = visible;
      visible = e.isIntersecting;
      if (visible && !was) raf = requestAnimationFrame(tick);
    });
    io.observe(canvas);
    window.addEventListener("resize", resize);
    resize();
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [kind, color, reduce]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}
