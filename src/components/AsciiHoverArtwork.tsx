"use client";

import { useEffect, useRef, useState } from "react";
import { RDF_BAYER, rdfDither, rdfEase, rdfNoise } from "@/components/ui/ridgeline-dither-footer";

export type SwissPosterVariant = "typo" | "arcs" | "cross" | "bauhaus";

interface AsciiHoverArtworkProps {
  variant: SwissPosterVariant;
  theme: "paper" | "terminal";
  title?: string;
  subtitle?: string;
  className?: string;
  cellSize?: number;
  brushRadius?: number;
  showControls?: boolean;
}

const ASCII_RAMP = " .:-=+*#%@";

function getPalette(theme: "paper" | "terminal") {
  if (theme === "terminal") {
    return {
      paper: "#141413",
      paperRgb: [20, 20, 19] as const,
      arcBg: "#16181a",
      typoBg: "#181715",
      bauhausBg: "#151718",
      ink: "#f4f3ef",
      accent: "#ff3b14",
      teal: "#3ba4b8",
      cream: "#262420",
      grey1: "#2e2d2a",
      grey2: "#8a877f",
      muted: "#9a9890",
    };
  }
  return {
    paper: "#eae7df",
    paperRgb: [234, 231, 223] as const,
    arcBg: "#e6eaec",
    typoBg: "#ece8df",
    bauhausBg: "#e9e6de",
    ink: "#161614",
    accent: "#e32914",
    teal: "#328da1",
    cream: "#dfd3c5",
    grey1: "#d1cdc4",
    grey2: "#6b6963",
    muted: "#5a5955",
  };
}

function drawSwissComposition(
  ctx: CanvasRenderingContext2D,
  variant: SwissPosterVariant,
  w: number,
  h: number,
  theme: "paper" | "terminal",
  time = 0
) {
  const pal = getPalette(theme);
  ctx.save();
  ctx.clearRect(0, 0, w, h);

  if (variant === "arcs") {
    // Concentric Swiss Arcs — uncropped, centered, rotating in a continuous loop
    ctx.fillStyle = pal.arcBg;
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.5;
    const minDim = Math.min(w, h);

    const arcs = [
      { r: minDim * 0.40, lw: minDim * 0.075, start: -Math.PI * 0.65, end: Math.PI * 0.35, speed: 0.35 },
      { r: minDim * 0.30, lw: minDim * 0.055, start: -Math.PI * 0.45, end: Math.PI * 0.20, speed: -0.52 },
      { r: minDim * 0.22, lw: minDim * 0.036, start: Math.PI * 0.10, end: Math.PI * 0.88, speed: 0.7 },
      { r: minDim * 0.15, lw: minDim * 0.022, start: -Math.PI * 0.15, end: Math.PI * 0.55, speed: -0.9 },
      { r: minDim * 0.45, lw: minDim * 0.012, start: Math.PI * 0.45, end: Math.PI * 1.15, speed: 0.22 },
    ];

    ctx.strokeStyle = pal.ink;
    ctx.lineCap = "butt";
    for (const a of arcs) {
      const offset = time * a.speed;
      ctx.beginPath();
      ctx.lineWidth = a.lw;
      ctx.arc(cx, cy, a.r, a.start + offset, a.end + offset);
      ctx.stroke();
    }

    // Center Swiss Vermilion dot
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.arc(cx, cy, minDim * 0.032, 0, Math.PI * 2);
    ctx.fill();
  } else if (variant === "cross") {
    // Reference Image 3: Wim Crouwel Swiss Red Isometric Faceted Cross
    ctx.fillStyle = pal.accent;
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.48;
    const cy = h * 0.54;
    const u = Math.min(w, h) * 0.16;

    ctx.fillStyle = "#e6e5e0";
    ctx.beginPath();
    ctx.moveTo(cx - u, cy);
    ctx.lineTo(cx - u, cy - u * 1.6);
    ctx.lineTo(cx, cy - u * 2.5);
    ctx.lineTo(cx, cy - u * 0.9);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(cx - u, cy);
    ctx.lineTo(cx - u * 2.5, cy);
    ctx.lineTo(cx - u * 1.6, cy - u * 0.9);
    ctx.lineTo(cx, cy - u * 0.9);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#7a7974";
    ctx.beginPath();
    ctx.moveTo(cx, cy - u * 0.9);
    ctx.lineTo(cx + u * 1.6, cy - u * 0.9);
    ctx.lineTo(cx + u * 0.7, cy);
    ctx.lineTo(cx - u, cy);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#111110";
    ctx.beginPath();
    ctx.moveTo(cx - u, cy);
    ctx.lineTo(cx, cy - u * 0.9);
    ctx.lineTo(cx, cy + u * 1.4);
    ctx.lineTo(cx - u, cy + u * 2.3);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#111110";
    ctx.font = `700 ${Math.round(Math.min(w, h) * 0.055)}px sans-serif`;
    ctx.fillText("helvetica", w * 0.56, h * 0.18);
    ctx.fillText("swiss.sys", w * 0.24, h * 0.18);
  } else if (variant === "bauhaus") {
    // Reference Image 4: 4x4 Modular Quarter-Circle Geometric Grid
    ctx.fillStyle = pal.paper;
    ctx.fillRect(0, 0, w, h);

    const size = Math.min(w, h);
    const ox = (w - size) * 0.5;
    const oy = (h - size) * 0.5;
    const cell = size / 4;

    const tiles: Array<{ bg: string; fg: string; corner: 0 | 1 | 2 | 3 }> = [
      { bg: pal.cream, fg: pal.teal, corner: 0 },
      { bg: pal.cream, fg: pal.paper, corner: 1 },
      { bg: pal.teal, fg: pal.teal, corner: 0 },
      { bg: pal.teal, fg: pal.teal, corner: 0 },

      { bg: pal.cream, fg: pal.paper, corner: 3 },
      { bg: pal.cream, fg: pal.cream, corner: 0 },
      { bg: pal.paper, fg: pal.ink, corner: 2 },
      { bg: pal.teal, fg: pal.accent, corner: 2 },

      { bg: pal.paper, fg: pal.teal, corner: 0 },
      { bg: pal.accent, fg: pal.paper, corner: 1 },
      { bg: pal.paper, fg: pal.paper, corner: 0 },
      { bg: pal.paper, fg: pal.ink, corner: 1 },

      { bg: pal.accent, fg: pal.accent, corner: 0 },
      { bg: pal.accent, fg: pal.paper, corner: 3 },
      { bg: pal.paper, fg: pal.cream, corner: 2 },
      { bg: pal.paper, fg: pal.ink, corner: 2 },
    ];

    tiles.forEach((tile, idx) => {
      const gx = idx % 4;
      const gy = Math.floor(idx / 4);
      const x = ox + gx * cell;
      const y = oy + gy * cell;

      ctx.fillStyle = tile.bg;
      ctx.fillRect(x, y, cell + 0.5, cell + 0.5);

      if (tile.fg !== tile.bg) {
        ctx.fillStyle = tile.fg;
        ctx.beginPath();
        const cx = tile.corner === 1 || tile.corner === 2 ? x + cell : x;
        const cy = tile.corner === 2 || tile.corner === 3 ? y + cell : y;
        const startAngle = tile.corner * (Math.PI / 2);
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, cell, startAngle, startAngle + Math.PI / 2);
        ctx.closePath();
        ctx.fill();
      }
    });
  } else {
    // Reference Image 1: OX3 / XAT Typographic Collision + Hairline Grid + Red Shapes
    ctx.fillStyle = pal.paper;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = pal.grey1;
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo((w / 4) * i, 0);
      ctx.lineTo((w / 4) * i, h);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, (h / 4) * i);
      ctx.lineTo(w, (h / 4) * i);
      ctx.stroke();
    }

    ctx.fillStyle = pal.accent;
    ctx.fillRect(w * 0.27, h * 0.04, w * 0.16, h * 0.28);
    ctx.fillRect(w * 0.68, h * 0.36, w * 0.28, h * 0.1);
    ctx.beginPath();
    ctx.arc(w * 0.36, h * 0.34, Math.min(w, h) * 0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(w * 0.58, h * 0.43, Math.min(w, h) * 0.055, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(w * 0.56, h * 0.74, w * 0.2, h * 0.22);

    ctx.fillStyle = pal.ink;
    ctx.textBaseline = "middle";
    const big = Math.round(Math.min(w, h) * 0.44);
    ctx.font = `900 ${big}px sans-serif`;
    ctx.fillText("O", w * 0.02, h * 0.2);
    ctx.fillText("X", w * 0.36, h * 0.2);
    ctx.fillText("3", w * 0.78, h * 0.22);

    ctx.fillText("X", w * 0.18, h * 0.53);
    ctx.fillText("A", w * 0.52, h * 0.53);

    ctx.fillText("3", w * 0.03, h * 0.82);
    ctx.fillText("8", w * 0.68, h * 0.83);

    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.5;
    const marks = [
      [14, 14],
      [w - 14, 14],
      [14, h - 14],
      [w - 14, h - 14],
    ];
    for (const [mx, my] of marks) {
      ctx.beginPath();
      ctx.moveTo(mx - 6, my);
      ctx.lineTo(mx + 6, my);
      ctx.moveTo(mx, my - 6);
      ctx.lineTo(mx, my + 6);
      ctx.stroke();
    }
  }

  ctx.restore();
}

/**
 * Swiss Design poster married with Ridgeline-style ordered Bayer dither,
 * scroll-reveal development, subtle ambient drift, click ripple wave, and
 * real-time ASCII art hover lens.
 */
export function AsciiHoverArtwork({
  variant,
  theme,
  title,
  subtitle,
  className = "",
  cellSize = 10,
  brushRadius = 135,
  showControls = false,
}: AsciiHoverArtworkProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);
  const ditherCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const pointerRef = useRef({
    x: -999,
    y: -999,
    ex: -999,
    ey: -999,
    active: false,
    smoothR: 0,
    tiltX: 0,
    tiltY: 0,
    pulseAt: -9999,
    pulseX: 0,
    pulseY: 0,
  });

  const revealAtRef = useRef<number | null>(null);
  const [forceAscii, setForceAscii] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (!offscreenRef.current) {
      offscreenRef.current = document.createElement("canvas");
    }
    if (!ditherCanvasRef.current) {
      ditherCanvasRef.current = document.createElement("canvas");
    }

    const off = offscreenRef.current;
    const offCtx = off.getContext("2d", { willReadFrequently: true });
    const ditherCvs = ditherCanvasRef.current;
    const ditherCtx = ditherCvs.getContext("2d");
    if (!offCtx || !ditherCtx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 1;
    let height = 1;
    let dpr = 1;
    let pixels: Uint8ClampedArray | null = null;
    let ditherImg: ImageData | null = null;
    let rafId = 0;
    let isVisible = true;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(120, Math.floor(rect.width));
      height = Math.max(120, Math.floor(rect.height));
      dpr = Math.min(2, window.devicePixelRatio || 1);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      off.width = width;
      off.height = height;
      drawSwissComposition(offCtx, variant, width, height, theme);
      pixels = offCtx.getImageData(0, 0, width, height).data;

      // Half-res ordered Bayer 8x8 dither buffer (2px pixel grain like RidgelineDitherFooter)
      const dw = Math.max(16, Math.ceil(width / 2));
      const dh = Math.max(16, Math.ceil(height / 2));
      ditherCvs.width = dw;
      ditherCvs.height = dh;
      ditherImg = ditherCtx.createImageData(dw, dh);
    };

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isVisible = entry.isIntersecting;
        if (isVisible && revealAtRef.current === null) {
          revealAtRef.current = reduced ? -Infinity : performance.now();
        }
        if (isVisible && !rafId) {
          rafId = requestAnimationFrame(renderFrame);
        }
      },
      { threshold: 0.12 }
    );
    io.observe(container);

    const renderFrame = (now: number) => {
      rafId = 0;
      if (!isVisible) return;

      const p = pointerRef.current;
      const pal = getPalette(theme);
      const age = revealAtRef.current === null ? 0 : now - revealAtRef.current;
      const develop = reduced ? 1 : rdfEase(Math.min(1, Math.max(0, age / 1100)));

      // Smooth pointer & parallax easing
      p.ex += (p.x - p.ex) * 0.2;
      p.ey += (p.y - p.ey) * 0.2;
      const targetTiltX = p.active ? ((p.x / width) - 0.5) * 10 : 0;
      const targetTiltY = p.active ? ((p.y / height) - 0.5) * 10 : 0;
      p.tiltX += (targetTiltX - p.tiltX) * 0.12;
      p.tiltY += (targetTiltY - p.tiltY) * 0.12;

      const targetR = forceAscii ? Math.max(width, height) * 1.5 : p.active ? brushRadius : 0;
      p.smoothR += (targetR - p.smoothR) * 0.18;

      // Click gust / ripple wave
      const pulseAge = (now - p.pulseAt) / 1000;
      const hasPulse = pulseAge >= 0 && pulseAge < 1.1 && !reduced;
      const pulseR = pulseAge * Math.max(width, height) * 0.9;

      // Continuously rotate concentric arcs in a smooth loop
      if (variant === "arcs" && !reduced) {
        drawSwissComposition(offCtx, variant, width, height, theme, now / 1000);
        pixels = offCtx.getImageData(0, 0, width, height).data;
      }

      // 1) Update Ordered Bayer 8x8 Dither Layer with subtle living drift
      if (pixels && ditherImg) {
        const dw = ditherCvs.width;
        const dh = ditherCvs.height;
        const out = ditherImg.data;
        const t = reduced ? 0 : now * 0.00055;
        const [pr, pg, pb] = pal.paperRgb;

        for (let dy = 0; dy < dh; dy++) {
          const sy = Math.min(height - 1, dy * 2);
          const by = (dy & 7) * 8;
          for (let dx = 0; dx < dw; dx++) {
            const sx = Math.min(width - 1, dx * 2);
            const srcIdx = (sy * width + sx) * 4;
            const sr = pixels[srcIdx];
            const sg = pixels[srcIdx + 1];
            const sb = pixels[srcIdx + 2];

            // Subtle drifting mist noise + Bayer 8x8 dither threshold
            const n = rdfNoise(dx * 0.045 + t, dy * 0.045 - t * 0.6, 17);
            const bayer = RDF_BAYER[by + (dx & 7)];
            const lum = (0.299 * sr + 0.587 * sg + 0.114 * sb) / 255;
            const inkStrength = theme === "paper" ? 1 - lum : lum;

            // Develop sweep + mist modulation
            const tone = Math.min(1, Math.max(0, inkStrength * develop * (0.85 + n * 0.25)));
            const ditherLevel = rdfDither(tone, 3, bayer);

            const dstIdx = (dy * dw + dx) * 4;
            if (ditherLevel === 0) {
              out[dstIdx] = pr;
              out[dstIdx + 1] = pg;
              out[dstIdx + 2] = pb;
              out[dstIdx + 3] = 255;
            } else if (ditherLevel === 1) {
              out[dstIdx] = Math.round((sr + pr) * 0.5);
              out[dstIdx + 1] = Math.round((sg + pg) * 0.5);
              out[dstIdx + 2] = Math.round((sb + pb) * 0.5);
              out[dstIdx + 3] = 255;
            } else {
              out[dstIdx] = sr;
              out[dstIdx + 1] = sg;
              out[dstIdx + 2] = sb;
              out[dstIdx + 3] = 255;
            }
          }
        }
        ditherCtx.putImageData(ditherImg, 0, 0);
      }

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Draw crisp Bayer-dithered Swiss artwork with subtle pointer parallax
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        ditherCvs,
        -p.tiltX,
        -p.tiltY,
        width + Math.abs(p.tiltX) * 2,
        height + Math.abs(p.tiltY) * 2
      );

      // 2) Overlay Real-time ASCII Art Lens (on hover, click ripple, or locked)
      if (pixels && (p.smoothR > 2 || hasPulse)) {
        const step = Math.max(7, cellSize);
        const cx = forceAscii ? width * 0.5 : p.ex;
        const cy = forceAscii ? height * 0.5 : p.ey;
        const r = p.smoothR;

        ctx.font = `700 ${step}px "Geist Mono", ui-monospace, monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        for (let y = step * 0.5; y < height; y += step) {
          for (let x = step * 0.5; x < width; x += step) {
            const dx = x - cx;
            const dy = y - cy;
            const dist = Math.sqrt(dx * dx + dy * dy);

            let inPulseBand = false;
            if (hasPulse) {
              const pdx = x - p.pulseX;
              const pdy = y - p.pulseY;
              const pDist = Math.sqrt(pdx * pdx + pdy * pdy);
              inPulseBand = Math.abs(pDist - pulseR) < 42;
            }

            if (dist <= r || inPulseBand) {
              const px = Math.min(width - 1, Math.max(0, Math.floor(x + p.tiltX)));
              const py = Math.min(height - 1, Math.max(0, Math.floor(y + p.tiltY)));
              const idx = (py * width + px) * 4;
              const cr = pixels[idx];
              const cg = pixels[idx + 1];
              const cb = pixels[idx + 2];

              const lum = (0.299 * cr + 0.587 * cg + 0.114 * cb) / 255;
              const intensity = theme === "paper" ? 1 - lum : lum;
              const charIdx = Math.min(
                ASCII_RAMP.length - 1,
                Math.max(0, Math.floor(intensity * (ASCII_RAMP.length - 1)))
              );

              ctx.fillStyle = pal.paper;
              ctx.fillRect(x - step * 0.5, y - step * 0.5, step + 0.5, step + 0.5);

              const ch = intensity < 0.08 ? "." : ASCII_RAMP[charIdx];
              ctx.fillStyle =
                intensity < 0.08 ? pal.grey1 : `rgb(${cr}, ${cg}, ${cb})`;
              ctx.fillText(ch, x, y);
            }
          }
        }

        // Swiss crosshair ring
        if (p.active && !forceAscii) {
          ctx.strokeStyle = pal.accent;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      ctx.restore();

      if (!reduced || p.active || forceAscii || p.smoothR > 2 || hasPulse) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const ensureLoop = () => {
      if (!rafId && isVisible) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    resize();
    ensureLoop();

    const ro = new ResizeObserver(() => {
      resize();
      ensureLoop();
    });
    ro.observe(container);

    const onMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      if (!pointerRef.current.active) {
        pointerRef.current.ex = nx;
        pointerRef.current.ey = ny;
      }
      pointerRef.current.x = nx;
      pointerRef.current.y = ny;
      pointerRef.current.active = true;
      ensureLoop();
    };

    const onLeave = () => {
      pointerRef.current.active = false;
      ensureLoop();
    };

    const onDown = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerRef.current.pulseX = e.clientX - rect.left;
      pointerRef.current.pulseY = e.clientY - rect.top;
      pointerRef.current.pulseAt = performance.now();
      ensureLoop();
    };

    container.addEventListener("pointermove", onMove);
    container.addEventListener("pointerleave", onLeave);
    container.addEventListener("pointerdown", onDown);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      container.removeEventListener("pointermove", onMove);
      container.removeEventListener("pointerleave", onLeave);
      container.removeEventListener("pointerdown", onDown);
    };
  }, [variant, theme, cellSize, brushRadius, forceAscii]);

  return (
    <div className={`flex flex-col overflow-hidden rounded-lg bg-surface ${className}`}>
      {showControls && (
        <div className="flex items-center justify-between border-b border-rule px-3 py-2 font-mono text-[10px] tracking-widest">
          <div className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 bg-accent" />
            <span className="font-semibold text-ink uppercase">
              {title ?? `SWISS_${variant.toUpperCase()}`}
            </span>
            {subtitle && (
              <span className="hidden text-muted sm:inline">{"// "}{subtitle}</span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setForceAscii((prev) => !prev)}
            className={`cursor-pointer border px-2 py-0.5 transition-colors ${
              forceAscii
                ? "border-accent bg-accent text-white"
                : "border-rule text-muted hover:border-ink hover:text-ink"
            }`}
          >
            {forceAscii ? "ASCII:LOCKED" : "DITHER × ASCII"}
          </button>
        </div>
      )}

      <div
        ref={containerRef}
        className="relative min-h-[220px] flex-1 cursor-crosshair overflow-hidden"
      >
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>
    </div>
  );
}
