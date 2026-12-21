"use client";

import { useEffect, useRef, useState } from "react";

interface CardDrop {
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
 * Cmatrix-style cascading monospace rain overlay scoped to its parent card.
 * Only animates while the parent card is hovered or focused.
 */
export function CardCmatrixOverlay() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const parent = canvasRef.current?.parentElement;
    if (!parent) return;

    const onEnter = () => setHovered(true);
    const onLeave = () => setHovered(false);

    parent.addEventListener("mouseenter", onEnter);
    parent.addEventListener("mouseleave", onLeave);
    parent.addEventListener("focusin", onEnter);
    parent.addEventListener("focusout", onLeave);

    return () => {
      parent.removeEventListener("mouseenter", onEnter);
      parent.removeEventListener("mouseleave", onLeave);
      parent.removeEventListener("focusin", onEnter);
      parent.removeEventListener("focusout", onLeave);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (!hovered) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const colW = 18;
    const rowH = 15;

    let width = parent.clientWidth || 300;
    let height = parent.clientHeight || 200;
    let cols = Math.max(6, Math.floor(width / colW));
    let rows = Math.max(6, Math.ceil(height / rowH) + 2);
    let dpr = Math.min(2, window.devicePixelRatio || 1);
    let rafId = 0;
    let lastTime = performance.now();
    let drops: CardDrop[] = [];

    const initDrops = () => {
      drops = Array.from({ length: cols }, (_, col) => {
        const len = 4 + Math.floor(Math.random() * 6);
        return {
          col,
          y: Math.random() * rows * 0.6,
          speed: 5 + Math.random() * 6,
          len,
          active: Math.random() < 0.65,
          cooldown: Math.random() * 1.4,
          chars: Array.from({ length: len + 2 }, () => randomChar()),
          mutateAcc: 0,
        };
      });
    };

    const resize = () => {
      width = parent.clientWidth || 300;
      height = parent.clientHeight || 200;
      cols = Math.max(6, Math.floor(width / colW));
      rows = Math.max(6, Math.ceil(height / rowH) + 2);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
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
      ctx.font = '500 11px "Geist Mono", ui-monospace, monospace';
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
              d.speed = 5 + Math.random() * 6;
            }
          }
          continue;
        }

        if (!reduced) {
          d.y += d.speed * dt;
          d.mutateAcc += dt;
          if (d.mutateAcc >= 0.12) {
            d.mutateAcc = 0;
            const idx = Math.floor(Math.random() * d.chars.length);
            d.chars[idx] = randomChar();
          }
          if (d.y - d.len > rows) {
            d.active = false;
            d.cooldown = 0.3 + Math.random() * 1.4;
            continue;
          }
        }

        const headRow = Math.floor(d.y);
        const x = d.col * colW + colW * 0.5;

        for (let t = 0; t < d.len; t++) {
          const r = headRow - t;
          if (r < 0 || r >= rows) continue;

          const ch = d.chars[(Math.abs(r) + t) % d.chars.length];
          const fade = 1 - t / d.len;

          if (t === 0) {
            ctx.fillStyle = "rgba(187, 247, 208, 0.42)";
          } else if (t === 1) {
            ctx.fillStyle = "rgba(134, 239, 172, 0.28)";
          } else {
            ctx.fillStyle = `rgba(62, 207, 142, ${0.22 * fade})`;
          }

          ctx.fillText(ch, x, r * rowH + rowH * 0.5);
        }
      }

      ctx.restore();

      if (!reduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    resize();
    rafId = requestAnimationFrame(render);

    const observer = new ResizeObserver(resize);
    observer.observe(parent);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [hovered]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 h-full w-full transition-opacity duration-300 ${
        hovered ? "opacity-100" : "opacity-0"
      }`}
    />
  );
}
