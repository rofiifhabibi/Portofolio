"use client";

import { useEffect, useRef } from "react";

export type AsciiStripScene = "hero" | "snake" | "pacman" | "radar" | "signal";

interface SupabaseAsciiStripProps {
  scene?: AsciiStripScene;
  rows?: number;
  className?: string;
}

const WAVE_LETTERS = "ABCDEFGHIJKLM";

const PAL = {
  bg: "#090a09",
  mint: "#3ecf8e",
  mintBright: "#86efac",
  mintDim: "#1f6f4d",
  white: "#f4f4f5",
  apple: "#ff4d4d",
  pacman: "#fde047",
  ghost: "#38bdf8",
  darkText: "#090a09",
};

function getLoopPath(w: number, h: number): Array<[number, number]> {
  const path: Array<[number, number]> = [];
  const x0 = 2;
  const x1 = Math.max(4, w - 3);
  const y0 = 1;
  const y1 = Math.max(3, h - 2);

  for (let x = x0; x <= x1; x++) path.push([x, y0]);
  for (let y = y0 + 1; y <= y1; y++) path.push([x1, y]);
  for (let x = x1 - 1; x >= x0; x--) path.push([x, y1]);
  for (let y = y1 - 1; y > y0; y--) path.push([x0, y]);
  return path;
}

/**
 * High-performance Canvas-based 100%-width animated ASCII strip.
 * Pauses automatically when scrolled offscreen via IntersectionObserver.
 */
export function SupabaseAsciiStrip({
  scene = "hero",
  rows = 8,
  className = "",
}: SupabaseAsciiStripProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ col: -1, row: -1, active: false });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 800;
    let height = 160;
    let dpr = 1;
    let pCols = 24;
    let totalCols = 96;
    let cellW = 10;
    let cellH = 20;
    let isVisible = true;
    let tick = 0;
    let lastStep = 0;
    let rafId = 0;
    let snakeLoop = getLoopPath(pCols, rows);

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(240, Math.floor(rect.width));
      pCols = width < 640 ? 10 : width < 1024 ? 16 : 24;
      totalCols = pCols * 4;
      cellW = width / totalCols;
      cellH = Math.max(18, Math.min(24, Math.floor(width / 56)));
      height = rows * cellH;
      dpr = Math.min(2, window.devicePixelRatio || 1);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      snakeLoop = getLoopPath(pCols, rows);
    };

    const drawCell = (
      c: number,
      r: number,
      ch: string,
      fg: string,
      bg: string
    ) => {
      const x = c * cellW;
      const y = r * cellH;
      if (bg !== "transparent") {
        ctx.fillStyle = bg;
        ctx.fillRect(x, y, cellW + 0.5, cellH + 0.5);
      }
      if (ch !== " ") {
        ctx.fillStyle = fg;
        ctx.fillText(ch, x + cellW * 0.5, y + cellH * 0.52);
      }
    };

    const renderFrame = (now: number) => {
      rafId = 0;
      if (!isVisible) return;

      if (!reduced && now - lastStep >= 95) {
        tick += 1;
        lastStep = now;
      }

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const fontSize = Math.max(11, Math.min(16, Math.floor(cellH * 0.78)));
      ctx.font = `600 ${fontSize}px "Geist Mono", ui-monospace, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const ptr = pointerRef.current;
      const loopLen = snakeLoop.length;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < totalCols; c++) {
          const panel = Math.floor(c / pCols);
          const lc = c % pCols;

          let ch = " ";
          let fg = PAL.mint;
          let bg = "transparent";

          const cursorDist = ptr.active
            ? Math.hypot((ptr.col - c) * 0.75, ptr.row - r)
            : 99;
          const isSparkleCore = cursorDist < 1.1;
          const isSparkleHalo = cursorDist >= 1.1 && cursorDist < 2.6;

          if (scene === "snake") {
            const offset = panel * 11;
            const headIdx = (tick + offset) % loopLen;
            const appleIdx =
              (Math.floor((tick + offset) / loopLen) * 13 + 10 + panel * 5) %
              loopLen;

            let snakeSeg = -1;
            for (let s = 0; s < 9; s++) {
              const idx = (headIdx - s + loopLen) % loopLen;
              const [sx, sy] = snakeLoop[idx];
              if (sx === lc && sy === r) {
                snakeSeg = s;
                break;
              }
            }
            const [ax, ay] = snakeLoop[appleIdx];

            if (snakeSeg === 0) {
              ch = "◈";
              fg = PAL.darkText;
              bg = PAL.white;
            } else if (snakeSeg > 0) {
              ch = snakeSeg % 2 === 0 ? "█" : "▓";
              fg = PAL.darkText;
              bg = snakeSeg < 4 ? PAL.mintBright : PAL.mint;
            } else if (ax === lc && ay === r) {
              ch = "●";
              fg = PAL.apple;
            } else {
              ch = (lc + r) % 4 === 0 ? "·" : " ";
              fg = PAL.mintDim;
            }
          } else if (scene === "pacman") {
            const isLane = r % 3 === 1;
            if (r === 0 || r === rows - 1) {
              ch = "═";
              fg = PAL.mintDim;
            } else if (isLane) {
              const lane = Math.floor(r / 3);
              const pacX = (tick + lane * 14) % totalCols;
              const ghostX = (pacX - 7 + totalCols) % totalCols;
              const ghost2X = (pacX - 11 + totalCols) % totalCols;
              const mouthOpen = tick % 2 === 0;

              if (c === pacX) {
                ch = mouthOpen ? "ᗧ" : "●";
                fg = PAL.darkText;
                bg = PAL.pacman;
              } else if (c === ghostX || c === ghost2X) {
                ch = "ᗣ";
                fg = PAL.darkText;
                bg = c === ghostX ? PAL.ghost : PAL.apple;
              } else if (c > pacX) {
                ch = c % 5 === 0 ? "◉" : "·";
                fg = c % 5 === 0 ? PAL.white : PAL.mintBright;
              }
            } else {
              ch = lc === 0 ? "│" : " ";
              fg = PAL.mintDim;
            }
          } else if (scene === "radar") {
            if (panel === 0 || panel === 2) {
              const cx = pCols * 0.5;
              const cy = (rows - 1) * 0.5;
              const dx = (lc - cx) * 0.65;
              const dy = r - cy;
              const dist = Math.sqrt(dx * dx + dy * dy);
              const angle = Math.atan2(dy, dx);
              const sweep =
                ((tick * 0.18 + panel * 1.5) % (Math.PI * 2)) - Math.PI;
              let diff = Math.abs(angle - sweep);
              if (diff > Math.PI) diff = Math.PI * 2 - diff;

              if (dist < 0.9) {
                ch = "◎";
                fg = PAL.darkText;
                bg = PAL.white;
              } else if (diff < 0.45 && dist < 4.2) {
                ch = "+";
                fg = PAL.darkText;
                bg = PAL.mintBright;
              } else if (
                Math.abs(dist - 2.2) < 0.45 ||
                Math.abs(dist - 3.8) < 0.45
              ) {
                ch = "·";
                fg = PAL.mint;
              }
            } else {
              if (lc < 11) {
                const chars = "[AA] [BBB] ";
                ch = chars[lc] ?? " ";
                fg = (lc + tick) % 5 === 0 ? PAL.darkText : PAL.mintBright;
                bg = (lc + tick) % 11 === 0 ? PAL.mint : "transparent";
              } else {
                const idx =
                  (lc - 11 + r + Math.floor(tick * 0.35)) % WAVE_LETTERS.length;
                ch = WAVE_LETTERS[idx];
                fg = PAL.darkText;
                bg = idx > 7 ? PAL.mintBright : PAL.mint;
              }
            }
          } else if (scene === "signal") {
            if (panel < 2) {
              const wave = Math.sin(c * 0.32 + tick * 0.22 + r * 0.65);
              if (wave > 0.48) {
                ch = "~";
                fg = PAL.darkText;
                bg = PAL.mintBright;
              } else if (wave > 0.05) {
                ch = "≈";
                fg = PAL.mint;
              } else if (wave > -0.4) {
                ch = "~";
                fg = PAL.mintDim;
              }
            } else {
              const waveH =
                2 +
                Math.sin(lc * 0.36 + tick * 0.16) * 1.8 +
                Math.cos(lc * 0.21 - tick * 0.11) * 1.4;
              const heightCells = Math.max(
                1,
                Math.min(rows - 2, Math.round(waveH + 1.2))
              );
              if (r === rows - 1) {
                ch = String(Math.min(9, heightCells + 2));
                fg = PAL.mint;
              } else if (r === rows - 2) {
                ch = lc % 4 === 0 ? "┴" : "─";
                fg = lc % 4 === 0 ? PAL.white : PAL.mint;
              } else {
                const fromBottom = rows - 2 - r;
                if (fromBottom <= heightCells) {
                  ch = "█";
                  fg =
                    fromBottom === heightCells && (lc + tick) % 5 === 0
                      ? PAL.white
                      : PAL.mint;
                }
              }
            }
          } else {
            // Minimal, airy abstract wave & scattered dither flecks for hero footer
            const wave =
              Math.sin(c * 0.14 + tick * 0.12 + r * 0.7) * 0.5 +
              Math.cos(c * 0.08 - tick * 0.09 - r * 0.4) * 0.5;
            const spark = (c * 19 + r * 37 + Math.floor(tick * 0.35)) % 43;

            if (wave > 0.72) {
              ch = spark % 3 === 0 ? "◇" : "∘";
              fg = PAL.mintBright;
            } else if (wave > 0.38) {
              ch = spark % 4 === 0 ? "+" : "·";
              fg = PAL.mint;
            } else if (spark === 0) {
              ch = "░";
              fg = PAL.mintDim;
            } else if ((c + r) % 6 === 0 && wave > -0.15) {
              ch = "·";
              fg = PAL.mintDim;
            }
          }

          if (isSparkleCore) {
            ch = "◇";
            fg = PAL.white;
          } else if (isSparkleHalo) {
            ch = (c + r + tick) % 2 === 0 ? "+" : "·";
            fg = PAL.mintBright;
          }

          drawCell(c, r, ch, fg, bg);
        }
      }

      ctx.restore();
      if (!reduced && isVisible) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && !rafId) {
          rafId = requestAnimationFrame(renderFrame);
        }
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const ro = new ResizeObserver(() => {
      resize();
      if (isVisible && !rafId) rafId = requestAnimationFrame(renderFrame);
    });
    ro.observe(container);

    resize();
    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
    };
  }, [scene, rows]);

  return (
    <div
      ref={containerRef}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const pCols = rect.width < 640 ? 10 : rect.width < 1024 ? 16 : 24;
        const col = Math.floor(
          ((e.clientX - rect.left) / rect.width) * (pCols * 4)
        );
        const row = Math.floor(((e.clientY - rect.top) / rect.height) * rows);
        pointerRef.current = { col, row, active: true };
      }}
      onMouseLeave={() => {
        pointerRef.current.active = false;
      }}
      className={`w-full overflow-hidden bg-transparent select-none ${className}`}
    >
      <canvas ref={canvasRef} className="block w-full" />
    </div>
  );
}
