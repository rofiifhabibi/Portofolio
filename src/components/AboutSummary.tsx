"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  RDF_BAYER,
  rdfDither,
  rdfHex,
  rdfPack,
} from "@/components/ui/ridgeline-dither-footer";

// Matches EmeraldSparkleCursor, EmeraldRaysBg & RidgelineDitherFooter palette
// Extended with hot white-emerald core tones for the welding-arc tip & sparks
const SPARKLE_TONES = [
  "#0c1712",
  "#11281e",
  "#183f2e",
  "#235e44",
  "#328a64",
  "#3ecf8e",
  "#86efac",
  "#d1fae5",
  "#ecfdf5",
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

interface WeldSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  intensity: number;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function segmentProgress(progress: number, start: number, end: number): number {
  if (end <= start) return progress >= end ? 1 : 0;
  return clamp01((progress - start) / (end - start));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

type WordVariant = "sans" | "display" | "emotiq" | "mono";

interface StyledWord {
  text: string;
  variant: WordVariant;
}

const ABOUT_WORDS: StyledWord[] = [
  { text: "Working", variant: "sans" },
  { text: "at", variant: "sans" },
  { text: "the", variant: "sans" },
  { text: "intersection", variant: "sans" },
  { text: "of", variant: "sans" },
  { text: "structured", variant: "sans" },
  { text: "editorial", variant: "sans" },
  { text: "layout", variant: "sans" },
  { text: "and", variant: "sans" },
  { text: "modern", variant: "sans" },
  { text: "React", variant: "emotiq" },
  { text: "engineering.", variant: "emotiq" },
  { text: "I", variant: "sans" },
  { text: "build", variant: "sans" },
  { text: "fast,", variant: "sans" },
  { text: "accessible,", variant: "sans" },
  { text: "and", variant: "sans" },
  { text: "enduring", variant: "sans" },
  { text: "digital", variant: "sans" },
  { text: "products", variant: "sans" },
  { text: "where", variant: "sans" },
  { text: "typography,", variant: "sans" },
  { text: "clarity,", variant: "sans" },
  { text: "and", variant: "sans" },
  { text: "subtle", variant: "sans" },
  { text: "generative", variant: "sans" },
  { text: "ASCII", variant: "sans" },
  { text: "details", variant: "sans" },
  { text: "replace", variant: "sans" },
  { text: "visual", variant: "emotiq" },
  { text: "noise.", variant: "emotiq" },
];

const VARIANT_CLASSES: Record<WordVariant, string> = {
  sans: "font-sans font-normal text-ink",
  display: "font-display font-normal text-ink tracking-wide",
  emotiq: "font-emotiq font-normal text-accent tracking-wide",
  mono: "font-mono text-[0.76em] font-medium uppercase tracking-[0.12em] text-accent",
};

const VARIANT_LABELS: Record<WordVariant, string> = {
  sans: "PLUS JAKARTA SANS",
  display: "ANDMOREY",
  emotiq: "EMOTIQ",
  mono: "DM MONO",
};

export function AboutSummary() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const progressRef = useRef(0);
  const velocityRef = useRef(0);
  const lastScrollTimeRef = useRef(0);
  const lastActiveWordRef = useRef(-1);
  const triggerCanvasRef = useRef<((spawnAtActive?: boolean) => void) | null>(null);

  const [progress, setProgress] = useState(0);
  const [headerHeight, setHeaderHeight] = useState(65);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Scroll-driven progress tracker
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(media.matches);
    syncMotion();
    media.addEventListener("change", syncMotion);

    const measureHeader = () => {
      const header = document.querySelector("header");
      if (header) {
        setHeaderHeight(Math.ceil(header.getBoundingClientRect().height));
      }
    };

    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      if (media.matches) {
        progressRef.current = 1;
        setProgress(1);
        return;
      }

      const section = sectionRef.current;
      if (!section) return;

      const header = document.querySelector("header");
      const topOffset = header ? Math.ceil(header.getBoundingClientRect().height) : 65;
      const rect = section.getBoundingClientRect();
      const viewportHeight = window.innerHeight - topOffset;
      const scrollable = section.offsetHeight - viewportHeight;

      if (scrollable <= 0) {
        progressRef.current = 1;
        setProgress(1);
        return;
      }

      const next = clamp01((topOffset - rect.top) / scrollable);
      const prev = progressRef.current;
      if (Math.abs(prev - next) >= 0.0005) {
        const now = performance.now();
        const dt = Math.max(8, now - (lastScrollTimeRef.current || now - 16));
        lastScrollTimeRef.current = now;
        const instantVel = Math.min(1, Math.abs(next - prev) / (dt * 0.0016));
        velocityRef.current = Math.max(velocityRef.current, instantVel);

        progressRef.current = next;
        setProgress(next);

        const nextActive = Math.min(
          ABOUT_WORDS.length - 1,
          Math.max(0, Math.floor((next / 0.84) * ABOUT_WORDS.length)),
        );
        const wordChanged =
          next > 0.01 && next < 0.99 && nextActive !== lastActiveWordRef.current;
        if (wordChanged) {
          lastActiveWordRef.current = nextActive;
        }
        triggerCanvasRef.current?.(wordChanged);
      }
    };

    const scheduleUpdate = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    const handleResize = () => {
      measureHeader();
      scheduleUpdate();
    };

    measureHeader();
    updateProgress();

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      media.removeEventListener("change", syncMotion);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", handleResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Bayer-dithered 4-cusp astroid sparkle engine that follows the focusing words
  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const offscreen = document.createElement("canvas");
    const offCtx = offscreen.getContext("2d");
    if (!offCtx) return;

    const pixel = 3; // Exact same 3px dither grain as EmeraldSparkleCursor
    const pal = new Uint32Array(SPARKLE_TONES.length + 1);
    pal[0] = 0;
    for (let i = 0; i < SPARKLE_TONES.length; i++) {
      pal[i + 1] = rdfPack(rdfHex(SPARKLE_TONES[i]) || [62, 207, 142]);
    }
    const nTones = pal.length;

    let width = Math.max(1, stage.clientWidth);
    let height = Math.max(1, stage.clientHeight);
    let gw = Math.max(1, Math.ceil(width / pixel));
    let gh = Math.max(1, Math.ceil(height / pixel));
    let img = offCtx.createImageData(gw, gh);
    let buf = new Uint32Array(img.data.buffer);
    let toneMap = new Float32Array(gw * gh);

    const resize = () => {
      width = Math.max(1, stage.clientWidth);
      height = Math.max(1, stage.clientHeight);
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
    const weldSparks: WeldSpark[] = [];
    const lead = {
      x: width * 0.15,
      y: height * 0.4,
      tx: width * 0.15,
      ty: height * 0.4,
      w: 110,
      h: 48,
      tw: 110,
      th: 48,
      initialized: false,
    };

    let rafId = 0;
    let lastTime = performance.now();

    const stampApertureArc = (
      cxPx: number,
      cyPx: number,
      radiusPx: number,
      angleOffset: number,
      strength: number,
    ) => {
      const cx = cxPx / pixel;
      const cy = cyPx / pixel;
      const r = Math.max(4, radiusPx / pixel);
      let x0 = gw;
      let x1 = -1;
      let y0 = gh;
      let y1 = -1;

      const segments = 3;
      const arcSpan = Math.PI * 0.42;
      for (let seg = 0; seg < segments; seg++) {
        const startA = angleOffset + (seg * Math.PI * 2) / segments;
        const steps = 14;
        for (let s = 0; s <= steps; s++) {
          const a = startA + (s / steps) * arcSpan;
          const gx = Math.round(cx + Math.cos(a) * r);
          const gy = Math.round(cy + Math.sin(a) * r);
          if (gx < 0 || gx >= gw || gy < 0 || gy >= gh) continue;
          const taper = Math.sin((s / steps) * Math.PI);
          const val = strength * (0.3 + taper * 0.7);
          const idx = gy * gw + gx;
          if (val > toneMap[idx]) toneMap[idx] = val;
          if (gx < x0) x0 = gx;
          if (gx > x1) x1 = gx;
          if (gy < y0) y0 = gy;
          if (gy > y1) y1 = gy;
        }
      }
      return { x0, x1, y0, y1 };
    };

    const stampBrackets = (
      cxPx: number,
      cyPx: number,
      wPx: number,
      hPx: number,
      strength: number,
    ) => {
      const xL = Math.round((cxPx - wPx * 0.5 - 8) / pixel);
      const xR = Math.round((cxPx + wPx * 0.5 + 8) / pixel);
      const yT = Math.round((cyPx - hPx * 0.5 - 6) / pixel);
      const yB = Math.round((cyPx + hPx * 0.5 + 6) / pixel);
      const arm = Math.max(3, Math.min(7, Math.round(Math.min(wPx, hPx) / (pixel * 3.2))));

      let x0 = gw;
      let x1 = -1;
      let y0 = gh;
      let y1 = -1;

      const plot = (gx: number, gy: number, val: number) => {
        if (gx < 0 || gx >= gw || gy < 0 || gy >= gh) return;
        const idx = gy * gw + gx;
        if (val > toneMap[idx]) toneMap[idx] = val;
        if (gx < x0) x0 = gx;
        if (gx > x1) x1 = gx;
        if (gy < y0) y0 = gy;
        if (gy > y1) y1 = gy;
      };

      for (let i = 0; i <= arm; i++) {
        const fade = strength * (1 - (i / (arm + 1)) * 0.65);
        // Top-left ⌜
        plot(xL + i, yT, fade);
        plot(xL, yT + i, fade);
        // Bottom-right ⌟
        plot(xR - i, yB, fade);
        plot(xR, yB - i, fade);
      }

      // Hot corner tips
      plot(xL, yT, Math.min(1, strength * 1.15));
      plot(xR, yB, Math.min(1, strength * 1.15));

      return { x0, x1, y0, y1 };
    };

    const stampEnergyWave = (
      focusX: number,
      p: number,
      time: number,
      vel: number,
      visibility: number,
    ) => {
      if (visibility <= 0.02) return { x0: gw, x1: -1, y0: gh, y1: -1 };
      const baseY = gh - Math.max(6, Math.round(gh * 0.095));
      const fx = focusX / pixel;
      const sigma = Math.max(18, gw * 0.16);
      const amp = (2.2 + vel * 6.5) * visibility;
      let x0 = gw;
      let x1 = -1;
      let y0 = gh;
      let y1 = -1;

      for (let gx = 0; gx < gw; gx++) {
        const dist = (gx - fx) / sigma;
        const bell = Math.exp(-dist * dist);
        const wave =
          Math.sin(gx * 0.11 - time * 2.4 - p * 14) * 0.6 +
          Math.sin(gx * 0.27 + time * 1.8) * 0.4;
        const cy = baseY + wave * amp * (0.28 + bell * 0.95);
        const band = 1 + bell * (2.4 + vel * 2.6);

        const gyStart = Math.max(0, Math.floor(cy - band));
        const gyEnd = Math.min(gh - 1, Math.ceil(cy + band));
        for (let gy = gyStart; gy <= gyEnd; gy++) {
          const d = Math.abs(gy - cy) / band;
          if (d > 1) continue;
          const val =
            Math.pow(1 - d, 1.55) *
            (0.14 + bell * 0.68) *
            (0.75 + vel * 0.35) *
            visibility;
          if (val <= 0.03) continue;
          const idx = gy * gw + gx;
          if (val > toneMap[idx]) toneMap[idx] = val;
          if (gx < x0) x0 = gx;
          if (gx > x1) x1 = gx;
          if (gy < y0) y0 = gy;
          if (gy > y1) y1 = gy;
        }
      }
      return { x0, x1, y0, y1 };
    };

    const spawnWeldSpark = (x: number, y: number, biasRight = true) => {
      if (weldSparks.length > 72) weldSparks.shift();
      // Fan sparks outward like a welding/laser torch hit
      const baseAngle = biasRight
        ? -Math.PI * 0.42 + Math.random() * Math.PI * 0.92
        : -Math.PI * 0.8 + Math.random() * Math.PI * 1.1;
      const speed = 0.85 + Math.random() * 2.2;
      weldSparks.push({
        x: x + (Math.random() - 0.5) * 3,
        y: y + (Math.random() - 0.5) * 3,
        vx: Math.cos(baseAngle) * speed,
        vy: Math.sin(baseAngle) * speed - 0.35,
        life: 0,
        maxLife: 240 + Math.random() * 340,
        intensity: 0.9 + Math.random() * 0.25,
      });
    };

    const stampSpark = (
      px: number,
      py: number,
      vx: number,
      vy: number,
      strength: number,
    ) => {
      const cx = px / pixel;
      const cy = py / pixel;
      const len = Math.min(4.2, Math.max(1.2, Math.hypot(vx, vy) * 1.55));
      const inv = Math.max(0.001, Math.hypot(vx, vy));
      const dx = vx / inv;
      const dy = vy / inv;

      let x0 = gw;
      let x1 = -1;
      let y0 = gh;
      let y1 = -1;

      const steps = Math.ceil(len * 1.4);
      for (let s = 0; s <= steps; s++) {
        const t = s / Math.max(1, steps);
        const gx = Math.round(cx - dx * t * len);
        const gy = Math.round(cy - dy * t * len);
        if (gx < 0 || gx >= gw || gy < 0 || gy >= gh) continue;
        const val = strength * (1 - t * 0.72);
        const idx = gy * gw + gx;
        if (val > toneMap[idx]) toneMap[idx] = val;
        if (gx < x0) x0 = gx;
        if (gx > x1) x1 = gx;
        if (gy < y0) y0 = gy;
        if (gy > y1) y1 = gy;
      }

      return { x0, x1, y0, y1 };
    };

    const getWordCenter = (idx: number) => {
      const el = wordRefs.current[idx];
      if (!el) return null;
      const stageRect = stage.getBoundingClientRect();
      const wordRect = el.getBoundingClientRect();
      return {
        x: wordRect.left - stageRect.left + wordRect.width * 0.5,
        y: wordRect.top - stageRect.top + wordRect.height * 0.5,
        w: wordRect.width,
        h: wordRect.height,
      };
    };

    const spawnAstroid = (
      x: number,
      y: number,
      spreadX: number,
      spreadY: number,
      accentBoost: boolean,
    ) => {
      if (particles.length > 48) particles.shift();
      const angle = Math.random() * Math.PI * 2;
      const speed = accentBoost
        ? 0.45 + Math.random() * 1.15
        : 0.2 + Math.random() * 0.6;

      particles.push({
        x: x + (Math.random() - 0.5) * spreadX,
        y: y + (Math.random() - 0.5) * spreadY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.28,
        ry: accentBoost ? 14 + Math.random() * 16 : 9 + Math.random() * 11,
        life: 0,
        maxLife: accentBoost ? 560 + Math.random() * 340 : 420 + Math.random() * 260,
        intensity: accentBoost ? 1.0 : 0.85,
      });
    };

    const stampAstroid = (
      cxPx: number,
      cyPx: number,
      ryPx: number,
      rxRatio: number,
      strength: number,
      shimmerTime: number,
      withHalo: boolean,
    ) => {
      const cx = cxPx / pixel;
      const cy = cyPx / pixel;
      const ry = Math.max(2, ryPx / pixel);
      const rx = Math.max(1.5, ry * rxRatio);
      const pad = withHalo ? ry * 0.48 : 1;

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
            const core = Math.pow(1 - d, 0.78);
            const ang = Math.atan2(gy - cy, gx - cx);
            const shimmer = 0.86 + 0.14 * Math.sin(ang * 4 + shimmerTime);
            tVal = Math.min(1, core * shimmer * strength);
          } else if (withHalo && d < 1.6) {
            const halo = 1 - (d - 1) / 0.6;
            tVal = Math.pow(halo, 1.8) * 0.3 * strength;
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

      const p = progressRef.current;
      velocityRef.current *= Math.pow(0.9, dt / 16);
      const vel = velocityRef.current;

      const activeIdx = Math.min(
        ABOUT_WORDS.length - 1,
        Math.max(0, Math.floor((p / 0.84) * ABOUT_WORDS.length)),
      );
      const target = getWordCenter(activeIdx);
      if (target) {
        lead.tx = target.x;
        lead.ty = target.y;
        lead.tw = target.w;
        lead.th = target.h;
        if (!lead.initialized) {
          lead.x = target.x;
          lead.y = target.y;
          lead.w = target.w;
          lead.h = target.h;
          lead.initialized = true;
        }
      }

      lead.x += (lead.tx - lead.x) * 0.22;
      lead.y += (lead.ty - lead.y) * 0.22;
      lead.w += (lead.tw - lead.w) * 0.22;
      lead.h += (lead.th - lead.h) * 0.22;

      buf.fill(0);
      toneMap.fill(0);

      let minX = gw;
      let maxX = -1;
      let minY = gh;
      let maxY = -1;

      const expand = (b: { x0: number; x1: number; y0: number; y1: number }) => {
        if (b.x0 < minX) minX = b.x0;
        if (b.x1 > maxX) maxX = b.x1;
        if (b.y0 < minY) minY = b.y0;
        if (b.y1 > maxY) maxY = b.y1;
      };

      const shimmerTime = now * 0.0035;
      const activeVisibility = Math.sin(clamp01(p) * Math.PI);

      // 1) Lead Bayer-dithered astroid riding on the currently focusing word
      if (activeVisibility > 0.03 && lead.initialized) {
        const variant = ABOUT_WORDS[activeIdx].variant;
        const isAccent =
          variant === "emotiq" || variant === "display" || variant === "mono";
        const pulse = 1 + Math.sin(now * 0.0065) * 0.08;
        const mainRy = (isAccent ? 38 : 28) * pulse;
        expand(
          stampAstroid(
            lead.x,
            lead.y,
            mainRy,
            0.64,
            Math.min(1, (isAccent ? 0.96 : 0.78) * (0.35 + activeVisibility * 0.65)),
            shimmerTime,
            true,
          ),
        );
      }

      // 2) Trailing burst of mini astroids radiating from revealed words
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.life += dt;
        if (pt.life >= pt.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        const prog = pt.life / pt.maxLife;
        pt.x += pt.vx * (dt * 0.055);
        pt.y += pt.vy * (dt * 0.055);

        const fadeIn = Math.min(1, prog / 0.16);
        const fadeOut = Math.pow(1 - prog, 1.35);
        const alpha = fadeIn * fadeOut;
        const curRy = pt.ry * (0.65 + 0.35 * fadeIn) * (1 - prog * 0.25);

        expand(
          stampAstroid(
            pt.x,
            pt.y,
            curRy,
            0.62,
            pt.intensity * alpha,
            shimmerTime + i * 0.9,
            false,
          ),
        );
      }

      // 3) Rotating optical aperture arc + dynamic corner brackets around the active word
      if (activeVisibility > 0.04 && lead.initialized) {
        const arcRadius = Math.max(lead.w, lead.h) * 0.48 + 18 + vel * 12;
        const arcAngle = now * (0.0014 + vel * 0.0055) + p * Math.PI * 2;
        expand(
          stampApertureArc(
            lead.x,
            lead.y,
            Math.min(72, arcRadius),
            arcAngle,
            (0.45 + vel * 0.4) * activeVisibility,
          ),
        );
        expand(
          stampBrackets(
            lead.x,
            lead.y,
            lead.w,
            lead.h,
            (0.72 + vel * 0.28) * activeVisibility,
          ),
        );
      }

      // 4) Full-width Bayer-dithered energy ribbon surging under the active focus X
      expand(
        stampEnergyWave(
          lead.x,
          p,
          now * 0.0022,
          vel,
          activeVisibility,
        ),
      );

      // 5) Physics welding spark streaks (gravity + cooling trail)
      for (let i = weldSparks.length - 1; i >= 0; i--) {
        const sp = weldSparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          weldSparks.splice(i, 1);
          continue;
        }
        const prog = sp.life / sp.maxLife;
        const step = dt * 0.065;
        sp.x += sp.vx * step;
        sp.y += sp.vy * step;
        sp.vy += 0.16 * step; // gravity pulls molten sparks downward
        sp.vx *= 0.985;

        const alpha = Math.pow(1 - prog, 1.15);
        expand(stampSpark(sp.x, sp.y, sp.vx, sp.vy, sp.intensity * alpha));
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

      const dx = Math.abs(lead.tx - lead.x);
      const dy = Math.abs(lead.ty - lead.y);
      if (
        particles.length > 0 ||
        weldSparks.length > 0 ||
        vel > 0.02 ||
        dx > 0.5 ||
        dy > 0.5 ||
        activeVisibility > 0.04
      ) {
        rafId = requestAnimationFrame(render);
      }
    };

    const ensureLoop = () => {
      if (!rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(render);
      }
    };

    triggerCanvasRef.current = (spawnAtActive = false) => {
      const p = progressRef.current;

      if (spawnAtActive) {
        const activeIdx = Math.min(
          ABOUT_WORDS.length - 1,
          Math.max(0, Math.floor((p / 0.84) * ABOUT_WORDS.length)),
        );
        const pos = getWordCenter(activeIdx);
        if (pos) {
          const variant = ABOUT_WORDS[activeIdx].variant;
          const isAccent =
            variant === "emotiq" || variant === "display" || variant === "mono";
          const count = isAccent ? 4 : 2;
          for (let i = 0; i < count; i++) {
            spawnAstroid(pos.x, pos.y, pos.w * 0.9, pos.h * 0.7, isAccent);
          }

          // Welding sparks fly directly off the active word corners
          const sparkCount = isAccent ? 6 : 3;
          for (let i = 0; i < sparkCount; i++) {
            const fromRight = i % 2 === 0;
            spawnWeldSpark(
              fromRight ? pos.x + pos.w * 0.5 + 4 : pos.x - pos.w * 0.5 - 4,
              fromRight ? pos.y + pos.h * 0.4 : pos.y - pos.h * 0.4,
              fromRight,
            );
          }
        }
      }
      ensureLoop();
    };

    const ro = new ResizeObserver(() => {
      resize();
      ensureLoop();
    });
    ro.observe(stage);

    ensureLoop();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      triggerCanvasRef.current = null;
    };
  }, [reducedMotion]);

  const effectiveProgress = reducedMotion ? 1 : progress;

  // Determine active typeface at the current reading focus point
  const activeWordIndex = Math.min(
    ABOUT_WORDS.length - 1,
    Math.max(0, Math.floor((effectiveProgress / 0.84) * ABOUT_WORDS.length)),
  );
  const activeVariant = ABOUT_WORDS[activeWordIndex].variant;

  // Smooth optical zoom anchored to the left margin
  const zoomEase = easeOutCubic(segmentProgress(effectiveProgress, 0, 0.9));
  const stageScale = reducedMotion ? 1 : 0.91 + zoomEase * 0.09;

  // Parallax drift for subtle giant background watermark typography
  const driftXTop = reducedMotion ? 0 : (0.5 - effectiveProgress) * 18;
  const driftXBottom = reducedMotion ? 0 : (effectiveProgress - 0.5) * 18;

  // Reading focus beam tracking vertically across the text block
  const beamY = 8 + effectiveProgress * 84;
  const beamX = 12 + Math.sin(effectiveProgress * Math.PI) * 32;
  const beamOpacity = reducedMotion
    ? 0
    : Math.sin(effectiveProgress * Math.PI) * 0.9 + 0.1;

  const footerProgress = easeOutCubic(segmentProgress(effectiveProgress, 0.84, 0.97));
  const hintOpacity = clamp01(1 - segmentProgress(effectiveProgress, 0.86, 0.97));
  const percent = Math.round(effectiveProgress * 100);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative w-full"
      style={reducedMotion ? undefined : { height: "280vh" }}
    >
      <div
        ref={stageRef}
        className={
          reducedMotion
            ? "relative flex w-full flex-col justify-center overflow-x-clip py-20 sm:py-28"
            : "sticky flex w-full flex-col justify-center overflow-hidden"
        }
        style={
          reducedMotion
            ? undefined
            : {
                top: `${headerHeight}px`,
                height: `calc(100vh - ${headerHeight}px)`,
              }
        }
      >
        {/* Full-bleed parallax ghost typography drifting behind the text */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-col justify-between overflow-hidden py-8 select-none"
        >
          <span
            className="whitespace-nowrap font-display text-[clamp(5rem,18vw,16rem)] leading-[0.82] tracking-wider text-ink/[0.025] will-change-transform"
            style={{ transform: `translate3d(${driftXTop.toFixed(2)}%, 0, 0)` }}
          >
            TYPOGRAPHY · CRAFT · SYSTEMS
          </span>
          <span
            className="whitespace-nowrap font-emotiq text-[clamp(4.5rem,16vw,14rem)] leading-[0.82] tracking-wide text-accent/[0.04] will-change-transform"
            style={{ transform: `translate3d(${driftXBottom.toFixed(2)}%, 0, 0)` }}
          >
            STRUCTURE · CLARITY · ASCII
          </span>
        </div>

        {/* Dynamic emerald spotlight aura tracking the active reading focus */}
        {!reducedMotion && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-none"
            style={{
              opacity: beamOpacity,
              background: `radial-gradient(circle 42vw at ${beamX.toFixed(1)}% ${beamY.toFixed(1)}%, rgba(62, 207, 142, 0.14), rgba(62, 207, 142, 0.04) 40%, transparent 72%)`,
            }}
          />
        )}

        {/* Bayer-dithered 4-cusp astroid sparkle layer matching EmeraldSparkleCursor */}
        {!reducedMotion && (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            style={{ imageRendering: "pixelated" }}
            className="pointer-events-none absolute inset-0 z-20 mix-blend-screen"
          />
        )}

        {/* Side-aligned editorial text block with integrated kinetic effects */}
        <div className="relative z-10 w-full px-5 sm:px-10 lg:px-14">
          <div className="relative max-w-[1060px]">
            {/* Main kinetic typography — blur pull-focus + laser-etch outline-to-fill */}
            <div
              className="origin-left will-change-transform"
              style={{
                transform: `scale(${stageScale.toFixed(4)})`,
              }}
            >
              <p className="text-left text-[1.6rem] leading-[1.36] tracking-tight sm:text-4xl sm:leading-[1.3] lg:text-[3.05rem] lg:leading-[1.24] xl:text-[3.45rem]">
                {ABOUT_WORDS.map((word, idx) => {
                  const start = (idx / ABOUT_WORDS.length) * 0.7;
                  const end = start + 0.2;
                  const raw = segmentProgress(effectiveProgress, start, end);
                  const wordProgress = easeOutCubic(raw);

                  const isExpressive =
                    word.variant === "display" || word.variant === "emotiq";

                  // True optical blur-to-sharp pull focus (calm & refined)
                  const blurPx = (1 - wordProgress) * 9;
                  const opacity = 0.16 + wordProgress * 0.84;
                  const translateY = (1 - wordProgress) * 10;
                  const wordScale = 1.04 - wordProgress * 0.04;

                  // Peak activity while word is actively snapping into focus
                  const focusPulse = Math.sin(raw * Math.PI);
                  const letterSpacing = isExpressive
                    ? `${(0.08 - wordProgress * 0.06).toFixed(3)}em`
                    : undefined;

                  // Underline sweep reserved strictly for the two focal EMOTIQ phrases
                  const underlineScale = isExpressive
                    ? easeOutCubic(segmentProgress(raw, 0.35, 1))
                    : 0;

                  // Subtle optical glow halo (accent only on focal EMOTIQ words)
                  const textShadow =
                    focusPulse > 0.12 && !reducedMotion && isExpressive
                      ? `0 0 ${(focusPulse * 18).toFixed(1)}px rgba(62, 207, 142, ${(focusPulse * 0.42).toFixed(2)})`
                      : "none";

                  // Laser-etch outline-to-fill transition reserved for focal EMOTIQ phrases
                  const etchPhase = isExpressive && raw > 0.04 && raw < 0.78 && !reducedMotion;
                  const fillAmount = isExpressive
                    ? easeOutCubic(segmentProgress(raw, 0.32, 0.88))
                    : 1;
                  const strokeColor = `rgba(134, 239, 172, ${(Math.sin(raw * Math.PI) * 0.85).toFixed(2)})`;
                  const etchedColor = `rgba(62, 207, 142, ${fillAmount.toFixed(2)})`;

                  return (
                    <span
                      key={`${word.text}-${idx}`}
                      ref={(el) => {
                        wordRefs.current[idx] = el;
                      }}
                      className={`relative mr-[0.26em] inline-block align-baseline will-change-[opacity,transform,filter] ${VARIANT_CLASSES[word.variant]}`}
                      style={{
                        opacity,
                        filter: blurPx > 0.08 ? `blur(${blurPx.toFixed(2)}px)` : "none",
                        transform: `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${wordScale.toFixed(3)})`,
                        letterSpacing,
                        textShadow,
                      }}
                    >
                      {/* Subtle emerald chromatic echo only on focal accent words */}
                      {isExpressive && focusPulse > 0.18 && !reducedMotion && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 select-none text-accent/35"
                          style={{
                            transform: `translate3d(${((1 - raw) * 6).toFixed(1)}px, ${((1 - raw) * -3).toFixed(1)}px, 0)`,
                            opacity: focusPulse * 0.4,
                            filter: `blur(${((1 - wordProgress) * 5).toFixed(1)}px)`,
                          }}
                        >
                          {word.text}
                        </span>
                      )}

                      <span
                        className="relative z-10"
                        style={
                          etchPhase
                            ? {
                                color: etchedColor,
                                WebkitTextStroke: `1px ${strokeColor}`,
                              }
                            : undefined
                        }
                      >
                        {word.text}
                      </span>

                      {/* Subtle laser-weld flash trace beneath expressive words during focus only */}
                      {isExpressive && underlineScale > 0.02 && (
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute right-0 -bottom-[0.06em] left-0 h-[1.5px] origin-left will-change-transform ${
                            word.variant === "emotiq"
                              ? "bg-gradient-to-r from-accent/20 via-accent to-[#ecfdf5]"
                              : "bg-gradient-to-r from-transparent via-accent/40 to-[#d1fae5]/85"
                          }`}
                          style={{
                            opacity: Math.max(0.22, focusPulse * 0.95),
                            transform: `scaleX(${underlineScale.toFixed(3)})`,
                            boxShadow:
                              underlineScale > 0.05 && underlineScale < 0.99
                                ? "0 0 10px rgba(62,207,142,0.7)"
                                : "none",
                          }}
                        >
                          {underlineScale > 0.04 && underlineScale < 0.98 && !reducedMotion && (
                            <span
                              className="absolute top-1/2 right-0 h-[4px] w-[4px] -translate-y-1/2 rounded-full bg-[#ecfdf5]"
                              style={{
                                boxShadow:
                                  "0 0 6px #86efac, 0 0 14px rgba(62,207,142,0.95)",
                              }}
                            />
                          )}
                        </span>
                      )}
                    </span>
                  );
                })}
              </p>

              {/* Minimal borderless footer metadata + link accompanying the text */}
              <div
                className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-3 will-change-[opacity,transform] sm:mt-11"
                style={{
                  opacity: footerProgress,
                  transform: `translate3d(0, ${((1 - footerProgress) * 12).toFixed(2)}px, 0)`,
                }}
              >
                <Link
                  href="/about"
                  className="group inline-flex items-center gap-2.5 font-mono text-xs tracking-[0.2em] text-muted uppercase transition-colors hover:text-accent"
                >
                  <span>Full Profile</span>
                  <span className="transition-transform duration-200 group-hover:translate-x-1">
                    -&gt;
                  </span>
                </Link>

                <span className="font-mono text-[10px] tracking-[0.2em] text-muted/70 uppercase">
                  Type ·{" "}
                  <span className="text-accent">{VARIANT_LABELS[activeVariant]}</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Hairline scroll-lock progress indicator */}
        {!reducedMotion && (
          <div className="pointer-events-none absolute right-0 bottom-0 left-0 px-5 pb-4 sm:px-10 lg:px-14">
            <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
              <span style={{ opacity: hintOpacity }}>Scroll to focus</span>
              <span className="tabular-nums text-accent">{percent}%</span>
            </div>
            <div className="h-px w-full overflow-hidden bg-rule">
              <div
                className="h-full bg-accent transition-none"
                style={{ width: `${(effectiveProgress * 100).toFixed(2)}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}