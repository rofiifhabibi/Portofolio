"use client";

import { useEffect, useRef, useState } from "react";

type AsciiMode = "CROSS" | "TORUS" | "WAVE";

const DENSITY = " .:-=+*#%@";
const COLS = 44;
const ROWS = 22;

function renderAsciiFrame(
  mode: AsciiMode,
  t: number,
  pointer: { x: number; y: number; active: boolean }
): string {
  const lines: string[] = [];

  for (let y = 0; y < ROWS; y++) {
    let row = "";
    const ny = (y / (ROWS - 1)) * 2 - 1;

    for (let x = 0; x < COLS; x++) {
      const nx = ((x / (COLS - 1)) * 2 - 1) * 1.15;

      // Pointer ripple distortion
      let ripple = 0;
      if (pointer.active) {
        const dx = x / COLS - pointer.x;
        const dy = y / ROWS - pointer.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        ripple = Math.max(0, 1 - dist * 3.2) * 0.65;
      }

      let value = 0;

      if (mode === "CROSS") {
        // Rotating Swiss Cross signed distance field
        const angle = Math.sin(t * 0.55) * 0.28;
        const cosA = Math.cos(angle);
        const sinA = Math.sin(angle);
        const rx = nx * cosA - ny * sinA;
        const ry = nx * sinA + ny * cosA;

        const inVertical = Math.abs(rx) < 0.24 && Math.abs(ry) < 0.72;
        const inHorizontal = Math.abs(ry) < 0.24 && Math.abs(rx) < 0.72;
        const borderFrame =
          Math.abs(Math.abs(nx) - 1.05) < 0.05 ||
          Math.abs(Math.abs(ny) - 0.92) < 0.06;

        if (inVertical || inHorizontal) {
          const pulse = 0.75 + 0.25 * Math.sin(t * 2.2 - (Math.abs(rx) + Math.abs(ry)) * 3);
          value = pulse;
        } else if (borderFrame) {
          value = 0.35;
        } else {
          const gridDots = (x % 4 === 0 && y % 2 === 0) ? 0.14 : 0;
          value = gridDots;
        }
      } else if (mode === "TORUS") {
        const r1 = 0.55;
        const r2 = 0.26;
        const distFromCenter = Math.sqrt(nx * nx + ny * ny);
        const ringDist = Math.abs(distFromCenter - r1);
        if (ringDist < r2) {
          const angle = Math.atan2(ny, nx);
          const shade = 0.5 + 0.5 * Math.cos(angle * 2 + t * 2.0);
          value = (1 - ringDist / r2) * (0.45 + 0.55 * shade);
        } else {
          value = (x + y) % 7 === 0 ? 0.1 : 0;
        }
      } else {
        // WAVE
        const wave1 = Math.sin(nx * 3.6 + t * 2.0);
        const wave2 = Math.cos(ny * 4.2 - t * 1.5);
        value = Math.max(0, (wave1 * wave2 + 1) * 0.45);
      }

      const finalVal = Math.min(0.999, Math.max(0, value + ripple));
      const charIndex = Math.floor(finalVal * (DENSITY.length - 1));
      row += DENSITY[charIndex];
    }
    lines.push(row);
  }

  return lines.join("\n");
}

/**
 * Interactive Swiss Design x ASCII generative canvas rendered in pure monospace text.
 */
export function AsciiSwissCross() {
  const [mode, setMode] = useState<AsciiMode>("CROSS");
  const [frame, setFrame] = useState<string>(() =>
    renderAsciiFrame("CROSS", 0, { x: 0.5, y: 0.5, active: false })
  );
  const pointerRef = useRef({ x: 0.5, y: 0.5, active: false });

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();

    const loop = (now: number) => {
      const elapsed = (now - start) / 1000;
      setFrame(renderAsciiFrame(mode, elapsed, pointerRef.current));
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [mode]);

  return (
    <div className="flex flex-col border border-rule bg-surface">
      {/* Header bar */}
      <div className="flex items-center justify-between border-b border-rule px-3 py-2 font-mono text-[11px]">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 bg-accent" />
          <span className="font-medium tracking-wider text-ink">
            FIG.01 // ASCII_MATRIX
          </span>
        </div>
        <div className="flex items-center gap-1">
          {(["CROSS", "TORUS", "WAVE"] as AsciiMode[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setMode(item)}
              className={`cursor-pointer px-2 py-0.5 text-[10px] tracking-wider transition-colors ${
                mode === item
                  ? "bg-ink text-paper"
                  : "text-muted hover:text-ink"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Monospace ASCII viewport */}
      <div
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          pointerRef.current = {
            x: (e.clientX - rect.left) / rect.width,
            y: (e.clientY - rect.top) / rect.height,
            active: true,
          };
        }}
        onMouseLeave={() => {
          pointerRef.current.active = false;
        }}
        className="flex items-center justify-center overflow-hidden p-4 sm:p-6"
      >
        <pre
          aria-label={`Interactive ASCII ${mode.toLowerCase()} visualization`}
          className="select-none font-mono text-[10px] leading-[1.15] tracking-[0.12em] text-ink sm:text-xs"
        >
          {frame}
        </pre>
      </div>

      {/* Footer telemetry */}
      <div className="flex items-center justify-between border-t border-rule px-3 py-1.5 font-mono text-[10px] text-muted">
        <span>CHARSET: &quot; .:-=+*#%@&quot;</span>
        <span>HOVER TO DISTORT // {COLS}×{ROWS}</span>
      </div>
    </div>
  );
}
