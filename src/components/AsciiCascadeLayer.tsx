"use client";

import { useEffect, useRef } from "react";

interface MatrixDrop {
  col: number;
  y: number;
  speed: number;
  len: number;
  active: boolean;
  cooldown: number;
  chars: string[];
  mutateAcc: number;
}

const MATRIX_CHARS =
  "0123456789ABCDEF+-:·◇∘ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉ";

function randomChar(): string {
  return MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)];
}

/**
 * Refined, airy cmatrix-style downward cascading monospace rain
 * tuned to the #090a09 + #3ecf8e palette so content stays 100% readable.
 */
export function AsciiCascadeLayer() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const colW = 24;
    const rowH = 18;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let cols = Math.max(10, Math.floor(width / colW));
    let rows = Math.max(16, Math.ceil(height / rowH) + 2);
    let dpr = 1;
    let rafId = 0;
    let lastTime = performance.now();
    let drops: MatrixDrop[] = [];

    const initDrops = () => {
      drops = Array.from({ length: cols }, (_, col) => {
        const len = 6 + Math.floor(Math.random() * 7);
        return {
          col,
          y: -Math.random() * rows,
          speed: 3.5 + Math.random() * 4.5, // Calm downward cmatrix pace (rows/sec)
          len,
          active: Math.random() < 0.42, // Sparse & airy, not a dense wall
          cooldown: Math.random() * 4,
          chars: Array.from({ length: len + 2 }, () => randomChar()),
          mutateAcc: 0,
        };
      });
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      cols = Math.max(10, Math.floor(width / colW));
      rows = Math.max(16, Math.ceil(height / rowH) + 2);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      initDrops();
    };

    const render = (now: number) => {
      rafId = 0;
      if (document.hidden) return;

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.font = '500 12px "Geist Mono", ui-monospace, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];

        if (!d.active) {
          if (!reduced) {
            d.cooldown -= dt;
            if (d.cooldown <= 0) {
              d.active = true;
              d.y = -1;
              d.speed = 3.5 + Math.random() * 4.5;
            }
          }
          continue;
        }

        if (!reduced) {
          d.y += d.speed * dt;
          d.mutateAcc += dt;
          if (d.mutateAcc >= 0.14) {
            d.mutateAcc = 0;
            const idx = Math.floor(Math.random() * d.chars.length);
            d.chars[idx] = randomChar();
          }
          if (d.y - d.len > rows) {
            d.active = false;
            d.cooldown = 0.8 + Math.random() * 3.5;
            continue;
          }
        }

        // Softer behind center content, slightly clearer in outer margins
        const xRatio = (d.col * colW + colW * 0.5) / width;
        const isMargin = xRatio < 0.14 || xRatio > 0.86;
        const baseScale = isMargin ? 1 : 0.48;

        const headRow = Math.floor(d.y);
        const x = d.col * colW + colW * 0.5;

        for (let t = 0; t < d.len; t++) {
          const r = headRow - t;
          if (r < 0 || r >= rows) continue;

          const ch = d.chars[(Math.abs(r) + t) % d.chars.length];
          const fade = 1 - t / d.len;

          if (t === 0) {
            ctx.fillStyle = `rgba(187, 247, 208, ${0.42 * baseScale})`;
          } else if (t === 1) {
            ctx.fillStyle = `rgba(134, 239, 172, ${0.3 * baseScale})`;
          } else {
            ctx.fillStyle = `rgba(62, 207, 142, ${0.22 * fade * baseScale})`;
          }

          ctx.fillText(ch, x, r * rowH + rowH * 0.5);
        }
      }

      ctx.restore();

      if (!reduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    const onVisibility = () => {
      if (!document.hidden && !reduced && !rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(render);
      }
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
