"use client";

import { useEffect, useRef, useState } from "react";

const SESSION_KEY = "porto-entrance-seen-v19";

type Phase = "dark" | "wave" | "locked" | "fade" | "done";

const FRONT_GLYPHS = "+x#";
const BACK_GLYPHS = ".·:";

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
}

export function SiteEntrance() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ x: -999, y: -999, active: false });
  const [phase, setPhase] = useState<Phase>("dark");

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const alreadySeen = window.sessionStorage.getItem(SESSION_KEY) === "1";

    if (prefersReduced || alreadySeen) {
      document.documentElement.dataset.entrance = "done";
      window.dispatchEvent(new Event("porto:entrance-reveal"));
      const id = window.requestAnimationFrame(() => setPhase("done"));
      return () => window.cancelAnimationFrame(id);
    }

    document.documentElement.dataset.entrance = "active";
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Calm, deliberate cinematic pacing (~5.2s total)
    const waveTimer = window.setTimeout(() => setPhase("wave"), 380);
    const lockTimer = window.setTimeout(() => setPhase("locked"), 2150);
    const fadeTimer = window.setTimeout(() => {
      document.documentElement.dataset.entrance = "revealing";
      window.dispatchEvent(new Event("porto:entrance-reveal"));
      setPhase("fade");
    }, 4050);
    const doneTimer = window.setTimeout(() => {
      // Write sessionStorage only after completion so React Strict Mode doesn't skip it
      window.sessionStorage.setItem(SESSION_KEY, "1");
      document.documentElement.dataset.entrance = "done";
      document.body.style.overflow = prevOverflow;
      setPhase("done");
    }, 5200);

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = e.clientX;
      pointerRef.current.y = e.clientY;
      pointerRef.current.active = true;
    };
    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    let rafId = 0;

    if (canvas && ctx) {
      let width = window.innerWidth;
      let height = window.innerHeight;

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();

      const sparks: Spark[] = [];
      const stars: Star[] = Array.from({ length: 48 }, (_, i) => ({
        x: ((i * 73.13) % 100) / 100,
        y: ((i * 41.77 + 13) % 100) / 100,
        r: 0.7 + ((i * 17) % 8) * 0.1,
        phase: i * 1.9,
      }));

      let shockwaveFired = false;
      const startTime = performance.now();
      let lastTime = startTime;

      const drawAstroid = (cx: number, cy: number, r: number, alpha: number) => {
        if (alpha <= 0.01) return;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = "#d1fae5";
        ctx.beginPath();
        ctx.moveTo(cx, cy - r);
        ctx.quadraticCurveTo(cx + r * 0.16, cy - r * 0.16, cx + r * 0.72, cy);
        ctx.quadraticCurveTo(cx + r * 0.16, cy + r * 0.16, cx, cy + r);
        ctx.quadraticCurveTo(cx - r * 0.16, cy + r * 0.16, cx - r * 0.72, cy);
        ctx.quadraticCurveTo(cx - r * 0.16, cy - r * 0.16, cx, cy - r);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };

      const render = (now: number) => {
        const dt = Math.min(34, Math.max(8, now - lastTime));
        lastTime = now;
        const elapsed = now - startTime;
        const t = elapsed * 0.001;

        const rise = Math.min(1, Math.max(0, (elapsed - 180) / 1850));
        const easedRise = 1 - Math.pow(1 - rise, 3);
        const fadeT =
          elapsed < 4050 ? 0 : Math.min(1, (elapsed - 4050) / 1150);
        const easedFade = fadeT * fadeT;
        const masterAlpha = easedRise * (1 - easedFade);

        // Emit subtle 4-cusp astroid burst on lock-in
        if (!shockwaveFired && elapsed >= 2120) {
          shockwaveFired = true;
          const cx = width * 0.5;
          const cy = height * 0.5;
          for (let i = 0; i < 16; i++) {
            const angle = (i / 16) * Math.PI * 2 + (Math.random() - 0.5) * 0.22;
            const speed = 1.4 + Math.random() * 2.5;
            sparks.push({
              x: cx + Math.cos(angle) * 28,
              y: cy + Math.sin(angle) * 14,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              life: 0,
              maxLife: 920 + Math.random() * 680,
              size: 6 + Math.random() * 8,
            });
          }
        }

        const ringElapsed = elapsed - 2120;
        const ringProgress =
          ringElapsed > 0 ? Math.min(1, ringElapsed / 1700) : -1;
        const ringRadius =
          ringProgress >= 0
            ? Math.pow(ringProgress, 0.78) * Math.hypot(width, height) * 0.52
            : -99;
        const ringAlpha =
          ringProgress >= 0 ? Math.pow(1 - ringProgress, 1.4) * 0.24 : 0;

        ctx.clearRect(0, 0, width, height);

        if (masterAlpha > 0.01) {
          // Subtle deep-space micro star specks
          for (const st of stars) {
            const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.4 + st.phase));
            ctx.globalAlpha = masterAlpha * twinkle * 0.35;
            ctx.fillStyle = "#86efac";
            ctx.fillRect(st.x * width, st.y * height, st.r, st.r);
          }

          // Subtle expanding lock-in ring
          if (ringAlpha > 0.01) {
            ctx.save();
            ctx.strokeStyle = "#3ecf8e";
            ctx.globalAlpha = ringAlpha * (1 - easedFade);
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(width * 0.5, height * 0.5, ringRadius, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          ctx.textAlign = "center";
          ctx.textBaseline = "middle";

          const spacingX = Math.max(20, Math.min(28, width / 52));
          const cols = Math.ceil(width / spacingX) + 6;
          const amplitude = Math.min(260, Math.max(150, height * 0.34));
          const partSpread = easedFade * height * 0.26;

          const pActive = pointerRef.current.active;
          const px = pointerRef.current.x;
          const py = pointerRef.current.y;

          // Traveling emerald signal pulse gliding along the DNA helix
          const pulsePos = ((t * 0.42) % 1.4) - 0.2;

          ctx.save();
          ctx.translate(width * 0.5, height * 0.5);
          ctx.rotate(-0.14);

          const halfSpan = cols * spacingX * 0.5;
          const strandA: { x: number; y: number; z: number; alpha: number }[] = [];
          const strandB: { x: number; y: number; z: number; alpha: number }[] = [];
          const backNodes: { x: number; y: number; z: number; glyph: string; boost: number; energy: number }[] = [];
          const frontNodes: { x: number; y: number; z: number; glyph: string; boost: number; energy: number }[] = [];
          const rungs: { x: number; y1: number; y2: number; z: number; boost: number; energy: number }[] = [];
          const crossovers: { x: number; y: number; alpha: number }[] = [];

          for (let i = 0; i < cols; i++) {
            const x = i * spacingX - halfSpan;
            const norm = Math.abs(x) / Math.max(1, halfSpan);
            const u = (x + halfSpan) / Math.max(1, halfSpan * 2);
            const edgeFade = Math.max(0, 1 - Math.pow(norm, 1.85));
            if (edgeFade <= 0.02) continue;

            // Reveal helix outward symmetrically from center
            const revealMask = Math.min(
              1,
              Math.max(0, (easedRise * 1.38 - norm) * 2.8),
            );
            if (revealMask <= 0.02) continue;

            // Slight phase offset so a graceful crossing curve frames the center clearly
            const phaseAngle = x * 0.0165 - t * 1.15;
            const sinA = Math.sin(phaseAngle);
            const cosA = Math.cos(phaseAngle);

            // Subtle 3D perspective bowing so the middle twists look lush & curved
            const perspA = 1 + cosA * 0.14;
            const perspB = 1 - cosA * 0.14;
            const yA = sinA * amplitude * perspA - partSpread * (sinA >= 0 ? -0.35 : 0.35);
            const yB = -sinA * amplitude * perspB - partSpread * (-sinA >= 0 ? -0.35 : 0.35);

            const vis = edgeFade * revealMask;
            strandA.push({ x, y: yA, z: cosA, alpha: vis });
            strandB.push({ x, y: yB, z: -cosA, alpha: vis });

            // Mark center helix twist / crossover points where the two curves intersect
            if (Math.abs(sinA) < 0.13) {
              crossovers.push({ x, y: (yA + yB) * 0.5, alpha: vis });
            }

            // Traveling energy packet across the helix
            const distToPulse = Math.abs(u - pulsePos);
            const energy = Math.max(0, 1 - distToPulse / 0.14);

            // Gentle interactive pointer ripple
            let boost = 0;
            if (pActive) {
              const dxW = px - width * 0.5;
              const dyW = py - height * 0.5;
              const lx = dxW * Math.cos(0.14) - dyW * Math.sin(0.14);
              const ly = dxW * Math.sin(0.14) + dyW * Math.cos(0.14);
              const d = Math.hypot(x - lx, ly);
              if (d < 170) boost = Math.pow(1 - d / 170, 2) * 0.7;
            }

            if (i % 2 === 0 && Math.abs(yA - yB) > 20) {
              rungs.push({
                x,
                y1: yA,
                y2: yB,
                z: cosA,
                boost: boost * vis,
                energy: energy * vis,
              });
            }

            const depthA = cosA;
            const depthB = -cosA;

            const glyphA =
              depthA > 0
                ? FRONT_GLYPHS[Math.min(2, Math.floor(((depthA + 1) * 0.5) * 3))]
                : BACK_GLYPHS[Math.min(2, Math.floor(((depthA + 1) * 0.5) * 3))];
            const glyphB =
              depthB > 0
                ? FRONT_GLYPHS[Math.min(2, Math.floor(((depthB + 1) * 0.5) * 3))]
                : BACK_GLYPHS[Math.min(2, Math.floor(((depthB + 1) * 0.5) * 3))];

            const nodeA = {
              x,
              y: yA,
              z: depthA,
              glyph: glyphA,
              boost: vis + boost * 0.45,
              energy,
            };
            const nodeB = {
              x,
              y: yB,
              z: depthB,
              glyph: glyphB,
              boost: vis + boost * 0.45,
              energy,
            };

            if (depthA < 0) backNodes.push(nodeA);
            else frontNodes.push(nodeA);

            if (depthB < 0) backNodes.push(nodeB);
            else frontNodes.push(nodeB);
          }

          // 0) Curved continuous backbone ribbons so the middle DNA twist reads unmistakably
          const drawBackbone = (pts: { x: number; y: number; z: number; alpha: number }[]) => {
            if (pts.length < 3) return;
            for (let i = 0; i < pts.length - 1; i++) {
              const p0 = pts[i];
              const p1 = pts[i + 1];
              const avgZ = (p0.z + p1.z) * 0.5;
              const segAlpha = (avgZ > 0 ? 0.44 : 0.18) * Math.min(p0.alpha, p1.alpha) * masterAlpha;
              if (segAlpha < 0.01) continue;
              ctx.strokeStyle = avgZ > 0 ? "#3ecf8e" : "#1f4d38";
              ctx.lineWidth = avgZ > 0 ? 2.6 : 1.4;
              ctx.globalAlpha = segAlpha;
              ctx.beginPath();
              ctx.moveTo(p0.x, p0.y);
              ctx.lineTo(p1.x, p1.y);
              ctx.stroke();
            }
          };
          drawBackbone(strandA);
          drawBackbone(strandB);

          // Highlight crossing nodes with concentric rings where both strands twist across
          for (const co of crossovers) {
            ctx.globalAlpha = 0.2 * co.alpha * masterAlpha;
            ctx.strokeStyle = "#86efac";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(co.x, co.y, 9, 0, Math.PI * 2);
            ctx.stroke();

            ctx.globalAlpha = 0.55 * co.alpha * masterAlpha;
            ctx.fillStyle = "#d1fae5";
            ctx.beginPath();
            ctx.arc(co.x, co.y, 4, 0, Math.PI * 2);
            ctx.fill();
          }

          // 1) Base-pair ASCII rungs linking both strands (brighten on signal pulse)
          ctx.font = '500 13px "DM Mono", ui-monospace, monospace';
          for (const rung of rungs) {
            const steps = Math.max(2, Math.floor(Math.abs(rung.y2 - rung.y1) / 20));
            const depthNorm = (Math.abs(rung.z) + 0.25) / 1.25;
            const alpha = Math.min(
              0.88,
              (0.18 + depthNorm * 0.26 + rung.boost * 0.3 + rung.energy * 0.45) *
                masterAlpha,
            );
            ctx.globalAlpha = alpha;
            ctx.fillStyle =
              rung.energy > 0.45
                ? "#86efac"
                : rung.z > 0.2
                  ? "#328a64"
                  : "#183f2e";

            for (let s = 1; s < steps; s++) {
              const frac = s / steps;
              const ry = rung.y1 + (rung.y2 - rung.y1) * frac;
              ctx.fillText(
                rung.energy > 0.55 ? "=" : s % 2 === 0 ? "·" : ":",
                rung.x,
                ry,
              );
            }
          }

          // 2) Subtle offset ghost echo strand behind for deeper 3D parallax
          ctx.font = '400 13px "DM Mono", ui-monospace, monospace';
          for (const n of backNodes) {
            ctx.globalAlpha = 0.1 * n.boost * masterAlpha;
            ctx.fillStyle = "#3ecf8e";
            ctx.fillText("·", n.x + 10, n.y + 12);
          }

          // 3) Back DNA strand (deep forest tones)
          for (const n of backNodes) {
            const depthN = (n.z + 1) * 0.5;
            const size = 13 + depthN * 6;
            ctx.font = `500 ${size.toFixed(1)}px "DM Mono", ui-monospace, monospace`;
            ctx.globalAlpha = Math.min(
              1,
              (0.24 + depthN * 0.36 + n.energy * 0.35) * n.boost * masterAlpha,
            );
            ctx.fillStyle =
              n.energy > 0.5
                ? "#328a64"
                : depthN > 0.28
                  ? "#235e44"
                  : "#183f2e";
            ctx.fillText(n.glyph, n.x, n.y);
          }

          // 4) Front DNA strand (large vivid emerald + hot mint crest & traveling pulse)
          for (const n of frontNodes) {
            const depthN = (n.z + 1) * 0.5;
            const size = 17 + (depthN - 0.5) * 16 + n.energy * 4;
            ctx.font = `600 ${size.toFixed(1)}px "DM Mono", ui-monospace, monospace`;
            ctx.globalAlpha = Math.min(
              1,
              (0.55 + depthN * 0.45) * n.boost * masterAlpha,
            );
            ctx.fillStyle =
              n.energy > 0.55 || n.z > 0.88
                ? "#d1fae5"
                : n.z > 0.56
                  ? "#86efac"
                  : "#3ecf8e";
            ctx.fillText(n.glyph, n.x, n.y);

            // Signature 4-cusp astroid glints on peak helix crests
            if (
              (n.z > 0.92 && Math.abs(Math.sin(n.x * 0.1 + t * 2)) > 0.65) ||
              (n.energy > 0.8 && n.z > 0.3)
            ) {
              drawAstroid(n.x, n.y, 8.5 + n.energy * 4.5, 0.84 * masterAlpha);
            }
          }

          ctx.restore();
          ctx.globalAlpha = 1;
        }

        // Render burst of 4-cusp astroid sparkles on lock-in
        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.life += dt;
          if (s.life >= s.maxLife) {
            sparks.splice(i, 1);
            continue;
          }
          const prog = s.life / s.maxLife;
          s.x += s.vx * (dt * 0.062);
          s.y += s.vy * (dt * 0.062);
          s.vx *= 0.975;
          s.vy *= 0.975;

          const alpha =
            Math.min(1, prog / 0.14) *
            Math.pow(1 - prog, 1.35) *
            (1 - easedFade);
          drawAstroid(s.x, s.y, s.size * (0.7 + 0.35 * (1 - prog)), alpha);
        }

        if (elapsed < 5250) {
          rafId = window.requestAnimationFrame(render);
        }
      };

      window.addEventListener("resize", resize);
      rafId = window.requestAnimationFrame(render);

      return () => {
        window.cancelAnimationFrame(rafId);
        window.clearTimeout(waveTimer);
        window.clearTimeout(lockTimer);
        window.clearTimeout(fadeTimer);
        window.clearTimeout(doneTimer);
        window.removeEventListener("resize", resize);
        window.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("mouseleave", onPointerLeave);
        document.body.style.overflow = prevOverflow;
      };
    }

    return () => {
      window.clearTimeout(waveTimer);
      window.clearTimeout(lockTimer);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  if (phase === "done") return null;

  const showText = phase === "wave" || phase === "locked" || phase === "fade";
  const isLocked = phase === "locked" || phase === "fade";
  const isFading = phase === "fade";

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#050605] select-none"
      style={{
        opacity: isFading ? 0 : 1,
        transition: "opacity 1150ms cubic-bezier(0.22, 1, 0.36, 1)",
        pointerEvents: isFading ? "none" : "auto",
      }}
    >
      {/* Full-viewport 3D ASCII DNA double-helix with traveling emerald pulse */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Soft dark vignette behind center wordmark for crisp legibility */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 46% 30% at 50% 50%, rgba(5, 6, 5, 0.82), rgba(5, 6, 5, 0.28) 60%, transparent 100%)",
        }}
      />

      {/* Clean pure ANDMOREY wordmark */}
      <div className="relative z-10 px-6 text-center">
        <p
          className="font-display text-[clamp(2.4rem,8.5vw,6.2rem)] leading-none font-normal tracking-[0.06em] uppercase"
          style={{
            color: isLocked ? "#f4f4f5" : "rgba(62, 207, 142, 0.28)",
            opacity: showText ? 1 : 0,
            filter: isLocked
              ? "blur(0px)"
              : showText
                ? "blur(4px)"
                : "blur(10px)",
            textShadow: isLocked
              ? "0 0 32px rgba(62, 207, 142, 0.42), 0 0 68px rgba(62, 207, 142, 0.16)"
              : "none",
            transform: isFading
              ? "scale(1.04)"
              : isLocked
                ? "scale(1)"
                : "scale(0.96)",
            transition:
              "opacity 900ms ease, color 900ms cubic-bezier(0.22, 1, 0.36, 1), filter 950ms ease, text-shadow 900ms ease, transform 950ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          ROFIIF ARIFIAN
        </p>

        <div
          className="mx-auto mt-5 h-px w-48 origin-center bg-gradient-to-r from-transparent via-accent to-transparent sm:w-64"
          style={{
            opacity: isLocked ? 0.9 : 0,
            transform: isLocked ? "scaleX(1)" : "scaleX(0)",
            boxShadow: isLocked ? "0 0 14px rgba(62,207,142,0.75)" : "none",
            transition:
              "opacity 650ms ease 140ms, transform 900ms cubic-bezier(0.22, 1, 0.36, 1) 140ms",
          }}
        />

        <p
          className="mt-4 font-mono text-[10px] tracking-[0.26em] uppercase"
          style={{
            color: isLocked ? "#3ecf8e" : "#8b9490",
            opacity: showText ? (isLocked ? 0.95 : 0.5) : 0,
            transition: "color 500ms ease, opacity 500ms ease",
          }}
        >
          {isLocked ? "Signal · Locked" : "Sys · Booting"}
        </p>
      </div>

      {/* Minimal corner coordinates */}
      <div className="pointer-events-none absolute right-0 bottom-0 left-0 flex items-center justify-between px-5 pb-5 font-mono text-[10px] tracking-[0.22em] text-muted/55 uppercase sm:px-10">
        <span>Portfolio · 26</span>
        <span>JKT · ID</span>
      </div>
    </div>
  );
}
