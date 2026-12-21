"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const GLYPHS = "@#%+=*:-.~<>^";

interface AsciiScrambleTextProps {
  text: string;
  className?: string;
}

interface ScrambleState {
  sourceText: string;
  revealedCount: number;
  scrambleTick: number;
  active: boolean;
}

/**
 * Displays crisp typography that ripples through fixed-slot ASCII glyphs on hover
 * without causing proportional-font layout shifts or line-wrap jitter.
 */
export function AsciiScrambleText({ text, className = "" }: AsciiScrambleTextProps) {
  const [state, setState] = useState<ScrambleState>({
    sourceText: text,
    revealedCount: text.length,
    scrambleTick: 0,
    active: false,
  });

  const rafRef = useRef<number | null>(null);
  const activeRef = useRef<boolean>(false);

  // Cancel any in-flight animation on unmount or text change
  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      activeRef.current = false;
    };
  }, [text]);

  const tokensWithOffsets = useMemo(() => {
    const rawTokens = text.split(/(\s+)/);
    const result: Array<{ token: string; isSpace: boolean; startIdx: number }> = [];
    let offset = 0;
    for (const token of rawTokens) {
      result.push({
        token,
        isSpace: /^\s+$/.test(token),
        startIdx: offset,
      });
      offset += token.length;
    }
    return result;
  }, [text]);

  const triggerScramble = () => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    if (activeRef.current) return;

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }

    activeRef.current = true;
    setState({
      sourceText: text,
      revealedCount: 0,
      scrambleTick: 0,
      active: true,
    });

    const startTime = performance.now();
    const duration = Math.min(720, Math.max(340, text.length * 26));
    let lastGlyphUpdate = startTime;

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 2);
      const nextRevealed = Math.floor(eased * text.length);

      let tickDelta = 0;
      if (now - lastGlyphUpdate >= 38) {
        lastGlyphUpdate = now;
        tickDelta = 1;
      }

      if (progress < 1) {
        setState((prev) => ({
          sourceText: text,
          revealedCount: nextRevealed,
          scrambleTick: prev.scrambleTick + tickDelta,
          active: true,
        }));
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
        activeRef.current = false;
        setState({
          sourceText: text,
          revealedCount: text.length,
          scrambleTick: 0,
          active: false,
        });
      }
    };

    rafRef.current = requestAnimationFrame(step);
  };

  const isScrambling = state.active && state.sourceText === text;
  const revealedCount = isScrambling ? state.revealedCount : text.length;
  const scrambleTick = isScrambling ? state.scrambleTick : 0;

  return (
    <span onMouseEnter={triggerScramble} className={`inline ${className}`}>
      {tokensWithOffsets.map(({ token, isSpace, startIdx }, tokenIdx) => {
        if (isSpace) {
          return <span key={`ws-${tokenIdx}`}>{token}</span>;
        }

        return (
          <span key={`w-${tokenIdx}`} className="inline-block whitespace-nowrap">
            {token.split("").map((char, localIdx) => {
              const globalIdx = startIdx + localIdx;
              const resolved = !isScrambling || globalIdx < revealedCount;
              const isFrontier = isScrambling && globalIdx === revealedCount;

              const glyphIdx =
                (globalIdx * 7 + scrambleTick * 5 + tokenIdx * 3) % GLYPHS.length;
              const glyph = GLYPHS[glyphIdx];

              return (
                <span key={globalIdx} className="relative inline-block">
                  <span
                    className={
                      resolved
                        ? "opacity-100 transition-opacity duration-75"
                        : "opacity-0"
                    }
                  >
                    {char}
                  </span>
                  {!resolved && (
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 flex items-center justify-center font-mono text-[0.82em] leading-none select-none ${
                        isFrontier ? "text-[#86efac]" : "text-accent"
                      }`}
                    >
                      {glyph}
                    </span>
                  )}
                </span>
              );
            })}
          </span>
        );
      })}
    </span>
  );
}
