"use client";

import { useEffect, useRef } from "react";
import {
  RDF_BAYER,
  rdfDither,
  rdfHex,
  rdfPack,
} from "@/components/ui/ridgeline-dither-footer";

const RAY_TONES = [
  "#090a09",
  "#0c1712",
  "#11281e",
  "#183f2e",
  "#235e44",
  "#328a64",
  "#3ecf8e",
];

/**
 * Volumetric diagonal emerald light rays rendered with the same
 * 8×8 ordered Bayer dither and pixel-scaled Uint32 ImageData technique
 * used in RidgelineDitherFooter.
 */
export function EmeraldRaysBg({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pal = new Uint32Array(
      RAY_TONES.map((hex) => rdfPack(rdfHex(hex) || [9, 10, 9]))
    );
    const nTones = pal.length;

    let w = 320;
    let h = 180;
    let img: ImageData | null = null;
    let buf = new Uint32Array(0);
    let angles = new Float32Array(0);
    let fades = new Float32Array(0);
    let isVisible = true;
    let lastDraw = 0;
    let rafId = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      // 2-3px dither pixel grain, matching RidgelineDitherFooter
      const pixel = 3;
      w = Math.max(120, Math.ceil(rect.width / pixel));
      h = Math.max(80, Math.ceil(rect.height / pixel));
      canvas.width = w;
      canvas.height = h;

      img = ctx.createImageData(w, h);
      buf = new Uint32Array(img.data.buffer);

      const total = w * h;
      angles = new Float32Array(total);
      fades = new Float32Array(total);

      const ox = w * 0.5;
      const oy = -h * 0.16;

      for (let y = 0; y < h; y++) {
        const dy = y - oy;
        const vy = Math.max(0, 1 - y / (h * 1.05));
        for (let x = 0; x < w; x++) {
          const dx = x - ox;
          const idx = y * w + x;
          angles[idx] = Math.atan2(dy, dx);
          const hx = 1 - Math.pow(Math.abs(x / w - 0.5) * 1.45, 2);
          fades[idx] = vy * Math.max(0.12, hx);
        }
      }
    };

    const draw = (now: number) => {
      rafId = 0;
      if (!isVisible || !img) return;

      if (reduced || now - lastDraw >= 62) {
        lastDraw = now;
        const t = reduced ? 0 : now * 0.0004;

        for (let y = 0; y < h; y++) {
          const by = (y & 7) * 8;
          const rowOffset = y * w;
          for (let x = 0; x < w; x++) {
            const idx = rowOffset + x;
            const a = angles[idx];

            const b1 = Math.sin(a * 9.0 + t) * 0.5 + 0.5;
            const b2 = Math.sin(a * 16.0 - t * 1.3 + 1.1) * 0.5 + 0.5;
            const b3 = Math.cos(a * 5.0 + t * 0.6) * 0.5 + 0.5;

            const beam = Math.pow(b1 * 0.45 + b2 * 0.35 + b3 * 0.2, 1.6);
            const tone = Math.min(0.88, beam * fades[idx]);

            buf[idx] = pal[rdfDither(tone, nTones, RDF_BAYER[by + (x & 7)])];
          }
        }
        ctx.putImageData(img, 0, 0);
      }

      if (!reduced && isVisible) {
        rafId = requestAnimationFrame(draw);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && !rafId) {
          rafId = requestAnimationFrame(draw);
        }
      },
      { threshold: 0.05 }
    );
    io.observe(canvas);

    const ro = new ResizeObserver(() => {
      resize();
      if (isVisible && !rafId) rafId = requestAnimationFrame(draw);
    });
    ro.observe(canvas);

    resize();
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ imageRendering: "pixelated" }}
      className={`pointer-events-none h-full w-full ${className}`}
    />
  );
}
