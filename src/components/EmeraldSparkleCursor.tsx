"use client";

import { useEffect, useRef } from "react";
import {
  RDF_BAYER,
  rdfDither,
  rdfHex,
  rdfPack,
} from "@/components/ui/ridgeline-dither-footer";

// Matches EmeraldRaysBg & RidgelineDitherFooter emerald gradient tones
// Index 0 is transparent so the dither dissolves cleanly over page content
const SPARKLE_TONES = [
  "#0c1712",
  "#11281e",
  "#183f2e",
  "#235e44",
  "#328a64",
  "#3ecf8e",
  "#86efac",
];

interface AstroidParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ry: number;
  life: number;
  maxLife: number;
  intensity: number;
}

/**
 * Global cursor sparkle effect shaped as a 4-cusp astroid (|x/rx|^(2/3) + |y/ry|^(2/3) <= 1)
 * rendered with the same 8×8 ordered Bayer dither, 3px pixel grain, and emerald gradient
 * palette used in EmeraldRaysBg (top) and RidgelineDitherFooter (bottom).
 */
export function EmeraldSparkleCursor() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (reduced || coarse) return;

    const offscreen = document.createElement("canvas");
    const offCtx = offscreen.getContext("2d");
    if (!offCtx) return;

    const pixel = 3; // Matches EmeraldRaysBg 3px dither grain
    const pal = new Uint32Array(SPARKLE_TONES.length + 1);
    pal[0] = 0; // Transparent
    for (let i = 0; i < SPARKLE_TONES.length; i++) {
      pal[i + 1] = rdfPack(rdfHex(SPARKLE_TONES[i]) || [62, 207, 142]);
    }
    const nTones = pal.length;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let gw = Math.max(1, Math.ceil(width / pixel));
    let gh = Math.max(1, Math.ceil(height / pixel));
    let img = offCtx.createImageData(gw, gh);
    let buf = new Uint32Array(img.data.buffer);
    let toneMap = new Float32Array(gw * gh);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      gw = Math.max(1, Math.ceil(width / pixel));
      gh = Math.max(1, Math.ceil(height / pixel));
      offscreen.width = gw;
      offscreen.height = gh;
      img = offCtx.createImageData(gw, gh);
      buf = new Uint32Array(img.data.buffer);
      toneMap = new Float32Array(gw * gh);
    };
    resize();

    const particles: AstroidParticle[] = [];
    const pointer = {
      x: -300,
      y: -300,
      ex: -300,
      ey: -300,
      lastSpawnX: -300,
      lastSpawnY: -300,
      active: false,
      hoveringInteractive: false,
      scale: 1,
    };

    let rafId = 0;
    let lastTime = performance.now();

    const spawnAstroid = (x: number, y: number, burst = false) => {
      if (particles.length > 36) particles.shift();
      const angle = Math.random() * Math.PI * 2;
      const speed = burst
        ? 0.55 + Math.random() * 1.45
        : 0.16 + Math.random() * 0.52;

      particles.push({
        x: x + (Math.random() - 0.5) * (burst ? 12 : 16),
        y: y + (Math.random() - 0.5) * (burst ? 12 : 16),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (burst ? 0.35 : 0.22),
        ry: burst ? 14 + Math.random() * 14 : 9 + Math.random() * 11,
        life: 0,
        maxLife: burst ? 460 + Math.random() * 320 : 380 + Math.random() * 280,
        intensity: burst ? 1.05 : 0.88,
      });
    };

    /**
     * Stamps an astroid SDF (|dx/rx|^(2/3) + |dy/ry|^(2/3) <= 1) into toneMap
     * and returns the clamped grid bounding box.
     */
    const stampAstroid = (
      cxPx: number,
      cyPx: number,
      ryPx: number,
      rxRatio: number,
      strength: number,
      shimmerTime: number,
      withHalo: boolean
    ) => {
      const cx = cxPx / pixel;
      const cy = cyPx / pixel;
      const ry = Math.max(2, ryPx / pixel);
      const rx = Math.max(1.5, ry * rxRatio);
      const pad = withHalo ? ry * 0.45 : 1;

      const x0 = Math.max(0, Math.floor(cx - rx - pad));
      const x1 = Math.min(gw - 1, Math.ceil(cx + rx + pad));
      const y0 = Math.max(0, Math.floor(cy - ry - pad));
      const y1 = Math.min(gh - 1, Math.ceil(cy + ry + pad));

      for (let gy = y0; gy <= y1; gy++) {
        const ny = Math.abs(gy - cy) / ry;
        const ny23 = Math.pow(ny, 2 / 3);
        const rowOffset = gy * gw;

        for (let gx = x0; gx <= x1; gx++) {
          const nx = Math.abs(gx - cx) / rx;
          const d = Math.pow(nx, 2 / 3) + ny23;

          let tVal = 0;
          if (d <= 1) {
            // Core-to-tip emerald gradient
            const core = Math.pow(1 - d, 0.78);
            const ang = Math.atan2(gy - cy, gx - cx);
            const shimmer =
              0.86 + 0.14 * Math.sin(ang * 4 + shimmerTime);
            tVal = Math.min(1, core * shimmer * strength);
          } else if (withHalo && d < 1.55) {
            // Soft dithered emerald dissolve halo outside the astroid
            const halo = 1 - (d - 1) / 0.55;
            tVal = Math.pow(halo, 1.8) * 0.28 * strength;
          }

          if (tVal > 0) {
            const idx = rowOffset + gx;
            if (tVal > toneMap[idx]) {
              toneMap[idx] = tVal;
            }
          }
        }
      }

      return { x0, x1, y0, y1 };
    };

    const render = (now: number) => {
      rafId = 0;
      const dt = Math.min(34, Math.max(8, now - lastTime));
      lastTime = now;

      pointer.ex += (pointer.x - pointer.ex) * 0.26;
      pointer.ey += (pointer.y - pointer.ey) * 0.26;
      const targetScale = pointer.hoveringInteractive ? 1.28 : 1;
      pointer.scale += (targetScale - pointer.scale) * 0.15;

      buf.fill(0);
      toneMap.fill(0);

      let minX = gw;
      let maxX = -1;
      let minY = gh;
      let maxY = -1;

      const expandBounds = (b: {
        x0: number;
        x1: number;
        y0: number;
        y1: number;
      }) => {
        if (b.x0 < minX) minX = b.x0;
        if (b.x1 > maxX) maxX = b.x1;
        if (b.y0 < minY) minY = b.y0;
        if (b.y1 > maxY) maxY = b.y1;
      };

      const shimmerTime = now * 0.003;

      // 1) Main cursor astroid sparkle (tall 4-cusp astroid matching reference)
      if (pointer.active) {
        const pulse = 1 + Math.sin(now * 0.006) * 0.06;
        const mainRy = 34 * pointer.scale * pulse;
        const bounds = stampAstroid(
          pointer.ex,
          pointer.ey,
          mainRy,
          0.62,
          pointer.hoveringInteractive ? 1.05 : 0.92,
          shimmerTime,
          true
        );
        expandBounds(bounds);
      }

      // 2) Trailing astroid sparkles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }

        const progress = p.life / p.maxLife;
        p.x += p.vx * (dt * 0.06);
        p.y += p.vy * (dt * 0.06);

        const fadeIn = Math.min(1, progress / 0.16);
        const fadeOut = Math.pow(1 - progress, 1.4);
        const alpha = fadeIn * fadeOut;
        const curRy = p.ry * (0.65 + 0.35 * fadeIn) * (1 - progress * 0.25);

        const bounds = stampAstroid(
          p.x,
          p.y,
          curRy,
          0.62,
          p.intensity * alpha,
          shimmerTime + i,
          false
        );
        expandBounds(bounds);
      }

      // Apply 8×8 ordered Bayer dither over dirty bounds
      if (maxX >= minX && maxY >= minY) {
        for (let gy = minY; gy <= maxY; gy++) {
          const by = (gy & 7) * 8;
          const rowOffset = gy * gw;
          for (let gx = minX; gx <= maxX; gx++) {
            const idx = rowOffset + gx;
            const tone = toneMap[idx];
            if (tone <= 0.01) continue;
            buf[idx] = pal[rdfDither(tone, nTones, RDF_BAYER[by + (gx & 7)])];
          }
        }
      }

      offCtx.putImageData(img, 0, 0);

      ctx.clearRect(0, 0, width, height);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(offscreen, 0, 0, width, height);

      const dx = Math.abs(pointer.x - pointer.ex);
      const dy = Math.abs(pointer.y - pointer.ey);
      if (pointer.active || particles.length > 0 || dx > 0.4 || dy > 0.4) {
        rafId = requestAnimationFrame(render);
      }
    };

    const ensureLoop = () => {
      if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(render);
      }
    };

    const isInteractiveTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return false;
      return Boolean(
        target.closest(
          "a, button, [role='button'], input, textarea, select, [data-sparkle]"
        )
      );
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const x = e.clientX;
      const y = e.clientY;
      if (!pointer.active) {
        pointer.ex = x;
        pointer.ey = y;
        pointer.lastSpawnX = x;
        pointer.lastSpawnY = y;
      }
      pointer.x = x;
      pointer.y = y;
      pointer.active = true;
      pointer.hoveringInteractive = isInteractiveTarget(e.target);

      const dist = Math.hypot(x - pointer.lastSpawnX, y - pointer.lastSpawnY);
      const threshold = pointer.hoveringInteractive ? 14 : 20;
      if (dist >= threshold) {
        pointer.lastSpawnX = x;
        pointer.lastSpawnY = y;
        spawnAstroid(x, y, false);
      }

      ensureLoop();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      for (let i = 0; i < 5; i++) {
        spawnAstroid(e.clientX, e.clientY, true);
      }
      ensureLoop();
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.hoveringInteractive = false;
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("mouseleave", onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ imageRendering: "pixelated" }}
      className="pointer-events-none fixed inset-0 z-50"
    />
  );
}
