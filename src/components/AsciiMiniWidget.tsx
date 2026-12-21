"use client";

import { useEffect, useRef } from "react";

export type MiniAsciiType = "snake" | "pacman" | "radar" | "signal";

interface AsciiMiniWidgetProps {
  type: MiniAsciiType;
  className?: string;
}

const PAL = {
  mint: "#3ecf8e",
  mintBright: "#86efac",
  mintDim: "#1f6f4d",
  mintFaint: "#123828",
  white: "#f4f4f5",
  dark: "#090a09",
};

type Dir = "R" | "L" | "D" | "U";

const DIR_ARROW: Record<Dir, string> = {
  R: "→",
  L: "←",
  D: "↓",
  U: "↑",
};

const CORNER_MAP: Record<string, string> = {
  "R->D": "┐",
  "D->R": "└",
  "L->D": "┌",
  "D->L": "┘",
  "R->U": "┘",
  "U->R": "┌",
  "L->U": "└",
  "U->L": "┐",
};

/**
 * Compact, borderless, monochrome-emerald Canvas ASCII micro-ornament.
 * Lives cleanly inside dedicated layout slots so it never overlaps text or cards.
 */
export function AsciiMiniWidget({ type, className = "" }: AsciiMiniWidgetProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ col: -1, row: -1, active: false });

  const cols =
    type === "radar" ? 13 : type === "signal" ? 22 : type === "snake" ? 18 : 16;
  const rows =
    type === "radar" ? 7 : type === "snake" ? 6 : type === "signal" ? 5 : 4;
  const cellW = 12;
  const cellH = 15;
  const width = cols * cellW;
  const height = rows * cellH;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = width * dpr;
    canvas.height = height * dpr;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let isVisible = true;
    let tick = 0;
    let lastStep = 0;
    let rafId = 0;

    // Local-random bounded snake state
    const snakeBody: Array<{ c: number; r: number; dir: Dir }> = [
      { c: 2, r: 2, dir: "R" },
      { c: 3, r: 2, dir: "R" },
      { c: 4, r: 2, dir: "R" },
      { c: 5, r: 2, dir: "R" },
    ];
    let target = { c: 12, r: 4 };
    let preferHorizontal = true;

    const pickTarget = (hc: number, hr: number) => {
      for (let tries = 0; tries < 12; tries++) {
        const nc = 1 + Math.floor(Math.random() * (cols - 2));
        const nr = Math.floor(Math.random() * rows);
        if (Math.abs(nc - hc) + Math.abs(nr - hr) >= 4) {
          return { c: nc, r: nr };
        }
      }
      return { c: hc < cols / 2 ? cols - 3 : 2, r: hr < rows / 2 ? rows - 1 : 0 };
    };

    const stepSnake = () => {
      const head = snakeBody[snakeBody.length - 1];
      const dx = target.c - head.c;
      const dy = target.r - head.r;

      if (dx === 0 && dy === 0) {
        target = pickTarget(head.c, head.r);
        preferHorizontal = Math.random() < 0.5;
        return;
      }

      let nextDir: Dir = head.dir;
      if (dx !== 0 && dy !== 0) {
        if (preferHorizontal) {
          nextDir = dx > 0 ? "R" : "L";
          if (Math.random() < 0.16) preferHorizontal = false;
        } else {
          nextDir = dy > 0 ? "D" : "U";
          if (Math.random() < 0.16) preferHorizontal = true;
        }
      } else if (dx !== 0) {
        nextDir = dx > 0 ? "R" : "L";
      } else {
        nextDir = dy > 0 ? "D" : "U";
      }

      const nc = Math.max(
        0,
        Math.min(cols - 1, head.c + (nextDir === "R" ? 1 : nextDir === "L" ? -1 : 0))
      );
      const nr = Math.max(
        0,
        Math.min(rows - 1, head.r + (nextDir === "D" ? 1 : nextDir === "U" ? -1 : 0))
      );

      snakeBody.push({ c: nc, r: nr, dir: nextDir });
      if (snakeBody.length > 12) snakeBody.shift();
    };

    const renderFrame = (now: number) => {
      rafId = 0;
      if (!isVisible) return;

      const stepMs = type === "snake" ? 280 : 150;
      if (!reduced && now - lastStep >= stepMs) {
        tick += 1;
        lastStep = now;
        if (type === "snake") stepSnake();
      }

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.font = '600 12px "Geist Mono", ui-monospace, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const ptr = pointerRef.current;

      if (type === "snake") {
        // Sparse grid anchor dots
        ctx.fillStyle = "rgba(62, 207, 142, 0.25)";
        for (let r = 0; r < rows; r += 2) {
          for (let c = 1; c < cols; c += 4) {
            ctx.fillRect(
              c * cellW + cellW * 0.5 - 1,
              r * cellH + cellH * 0.5 - 1,
              2,
              2
            );
          }
        }

        // Target [●]
        const tx = target.c * cellW;
        const ty = target.r * cellH;
        ctx.fillStyle = "rgba(134, 239, 172, 0.72)";
        ctx.fillRect(tx + 1, ty + 1, cellW - 2, cellH - 2);
        ctx.fillStyle = PAL.dark;
        ctx.beginPath();
        ctx.arc(tx + cellW * 0.5, ty + cellH * 0.5, 2.6, 0, Math.PI * 2);
        ctx.fill();

        const len = snakeBody.length;
        const whiteIdx = Math.max(0, len - 1 - (tick % Math.max(4, len - 3)));
        for (let i = 0; i < len; i++) {
          const seg = snakeBody[i];
          const nextSeg = i < len - 1 ? snakeBody[i + 1] : null;
          let ch = DIR_ARROW[seg.dir];
          if (nextSeg && nextSeg.dir !== seg.dir) {
            ch = CORNER_MAP[`${seg.dir}->${nextSeg.dir}`] ?? ch;
          }

          const x = seg.c * cellW;
          const y = seg.r * cellH;
          if (i === len - 1) {
            ctx.fillStyle = PAL.mintBright;
            ctx.fillRect(x, y, cellW, cellH);
            ctx.fillStyle = PAL.dark;
            ctx.fillText("◆", x + cellW * 0.5, y + cellH * 0.52);
          } else if (i === len - 2) {
            ctx.fillStyle = PAL.mintBright;
            ctx.fillRect(x, y, cellW, cellH);
            ctx.fillStyle = PAL.dark;
            ctx.fillText("●", x + cellW * 0.5, y + cellH * 0.52);
          } else if (i === len - 3) {
            ctx.fillStyle = PAL.mint;
            ctx.fillRect(x, y, cellW, cellH);
            ctx.fillStyle = PAL.dark;
            ctx.fillText("■", x + cellW * 0.5, y + cellH * 0.52);
          } else if (i === whiteIdx) {
            ctx.fillStyle = PAL.white;
            ctx.fillRect(x, y, cellW, cellH);
            ctx.fillStyle = PAL.dark;
            ctx.fillText("+", x + cellW * 0.5, y + cellH * 0.52);
          } else {
            ctx.fillStyle = PAL.mint;
            ctx.fillText(ch, x + cellW * 0.5, y + cellH * 0.52);
          }
        }
      } else {
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            let ch = " ";
            let fg = PAL.mintDim;

            const nearPtr =
              ptr.active && Math.hypot(ptr.col - c, ptr.row - r) < 1.6;

            if (type === "pacman") {
              const lane = r === 1 || r === 2;
              const cursor = (tick + r * 5) % cols;
              if (lane && c === cursor) {
                ch = "▸";
                fg = PAL.mintBright;
              } else if (lane && (c + tick) % 3 === 0) {
                ch = "∘";
                fg = PAL.mintDim;
              } else if (!lane && c % 5 === 0) {
                ch = "+";
                fg = PAL.mintFaint;
              }
            } else if (type === "radar") {
              const cx = (cols - 1) * 0.5;
              const cy = (rows - 1) * 0.5;
              const dx = (c - cx) * 0.55;
              const dy = r - cy;
              const dist = Math.hypot(dx, dy);
              const angle = Math.atan2(dy, dx);
              const sweep = ((tick * 0.22) % (Math.PI * 2)) - Math.PI;
              let diff = Math.abs(angle - sweep);
              if (diff > Math.PI) diff = Math.PI * 2 - diff;

              if (dist < 0.65) {
                ch = "◎";
                fg = PAL.mintBright;
              } else if (diff < 0.32 && dist < 3.1) {
                const absCos = Math.abs(Math.cos(sweep));
                const absSin = Math.abs(Math.sin(sweep));
                if (absCos > 0.85) ch = "─";
                else if (absSin > 0.85) ch = "│";
                else ch = Math.cos(sweep) * Math.sin(sweep) > 0 ? "╲" : "╱";
                fg = PAL.mintBright;
              } else if (Math.abs(dist - 3.0) < 0.42) {
                const isQuarter = Math.abs(dx) < 0.4 || Math.abs(dy) < 0.4;
                ch = isQuarter ? "∘" : "·";
                fg = isQuarter ? PAL.mint : PAL.mintDim;
              }
            } else {
              const phase = c * 0.42 - tick * 0.32;
              const yCenter = (rows - 1) * 0.5 + Math.sin(phase) * 1.45;
              const distToWave = Math.abs(r - yCenter);
              if (distToWave < 0.55) {
                ch = Math.cos(phase) > 0.35 ? "≈" : "~";
                fg = distToWave < 0.28 ? PAL.mintBright : PAL.mint;
              } else if (distToWave < 1.15 && (c + tick) % 2 === 0) {
                ch = "·";
                fg = PAL.mintDim;
              }
            }

            if (nearPtr) {
              ch = "◇";
              fg = PAL.white;
            }

            if (ch !== " ") {
              ctx.fillStyle = fg;
              ctx.fillText(ch, c * cellW + cellW * 0.5, r * cellH + cellH * 0.52);
            }
          }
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
    io.observe(canvas);

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, [type, width, height, cols, rows]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const col = Math.floor(((e.clientX - rect.left) / rect.width) * cols);
        const row = Math.floor(((e.clientY - rect.top) / rect.height) * rows);
        pointerRef.current = { col, row, active: true };
      }}
      onMouseLeave={() => {
        pointerRef.current.active = false;
      }}
      aria-hidden="true"
      className={`block shrink-0 bg-transparent opacity-85 select-none ${className}`}
      style={{ width, height }}
    />
  );
}
