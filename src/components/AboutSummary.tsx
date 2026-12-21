"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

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
  { text: "editorial", variant: "display" },
  { text: "layout", variant: "display" },
  { text: "and", variant: "sans" },
  { text: "modern", variant: "sans" },
  { text: "React", variant: "emotiq" },
  { text: "engineering.", variant: "emotiq" },
  { text: "I", variant: "sans" },
  { text: "build", variant: "sans" },
  { text: "fast,", variant: "display" },
  { text: "accessible,", variant: "sans" },
  { text: "and", variant: "sans" },
  { text: "enduring", variant: "sans" },
  { text: "digital", variant: "display" },
  { text: "products", variant: "display" },
  { text: "where", variant: "sans" },
  { text: "typography,", variant: "emotiq" },
  { text: "clarity,", variant: "emotiq" },
  { text: "and", variant: "sans" },
  { text: "subtle", variant: "sans" },
  { text: "generative", variant: "sans" },
  { text: "ASCII", variant: "mono" },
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
  const [progress, setProgress] = useState(0);
  const [headerHeight, setHeaderHeight] = useState(65);
  const [reducedMotion, setReducedMotion] = useState(false);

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
        setProgress(1);
        return;
      }

      const next = clamp01((topOffset - rect.top) / scrollable);
      setProgress((prev) => (Math.abs(prev - next) < 0.0005 ? prev : next));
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

        {/* Side-aligned editorial text block with integrated accompanying effects */}
        <div className="relative z-10 w-full px-5 sm:px-10 lg:px-14">
          <div className="relative max-w-[1040px] pl-6 sm:pl-10">
            {/* Left-edge vertical emerald focus rail + traveling node */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1 bottom-1 left-0 w-px bg-rule"
            >
              <div
                className="w-full origin-top bg-accent will-change-transform"
                style={{
                  height: "100%",
                  transform: `scaleY(${effectiveProgress.toFixed(4)})`,
                }}
              />
              {!reducedMotion && (
                <span
                  className="absolute -left-[3px] h-[7px] w-[7px] rounded-full bg-accent shadow-[0_0_14px_rgba(62,207,142,0.95)] will-change-transform"
                  style={{
                    top: `${(effectiveProgress * 100).toFixed(2)}%`,
                    transform: "translateY(-50%)",
                  }}
                />
              )}
            </div>

            {/* Subtle horizontal laser scanline tied to reading progress */}
            {!reducedMotion && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-0 left-0 h-px bg-gradient-to-r from-accent/70 via-accent/20 to-transparent will-change-transform"
                style={{
                  top: `${(effectiveProgress * 100).toFixed(2)}%`,
                  opacity: Math.sin(effectiveProgress * Math.PI) * 0.85,
                }}
              />
            )}

            {/* Main kinetic typography — starts genuinely blurred, sharpens word by word */}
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

                  // True optical blur-to-sharp pull focus
                  const blurPx = (1 - wordProgress) * 11;
                  const opacity = 0.14 + wordProgress * 0.86;
                  const translateY = (1 - wordProgress) * 12;
                  const wordScale = 1.07 - wordProgress * 0.07;

                  // Peak activity while word is actively snapping into focus
                  const focusPulse = Math.sin(raw * Math.PI);
                  const letterSpacing = isExpressive
                    ? `${(0.11 - wordProgress * 0.09).toFixed(3)}em`
                    : undefined;

                  // Underline sweep for expressive accent phrases
                  const underlineScale = isExpressive
                    ? easeOutCubic(segmentProgress(raw, 0.35, 1))
                    : 0;

                  // Emerald optical glow halo while snapping into focus
                  const textShadow =
                    focusPulse > 0.08 && !reducedMotion
                      ? word.variant === "emotiq" || word.variant === "mono"
                        ? `0 0 ${(focusPulse * 24).toFixed(1)}px rgba(62, 207, 142, ${(focusPulse * 0.55).toFixed(2)})`
                        : `0 0 ${(focusPulse * 18).toFixed(1)}px rgba(244, 244, 245, ${(focusPulse * 0.28).toFixed(2)})`
                      : "none";

                  return (
                    <span
                      key={`${word.text}-${idx}`}
                      className={`relative mr-[0.26em] inline-block align-baseline will-change-[opacity,transform,filter] ${VARIANT_CLASSES[word.variant]}`}
                      style={{
                        opacity,
                        filter: blurPx > 0.08 ? `blur(${blurPx.toFixed(2)}px)` : "none",
                        transform: `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${wordScale.toFixed(3)})`,
                        letterSpacing,
                        textShadow,
                      }}
                    >
                      {/* Offset emerald chromatic echo trail during transition */}
                      {focusPulse > 0.15 && !reducedMotion && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 select-none text-accent/45"
                          style={{
                            transform: `translate3d(${((1 - raw) * 8).toFixed(1)}px, ${((1 - raw) * -4).toFixed(1)}px, 0)`,
                            opacity: focusPulse * 0.5,
                            filter: `blur(${((1 - wordProgress) * 6).toFixed(1)}px)`,
                          }}
                        >
                          {word.text}
                        </span>
                      )}

                      <span className="relative z-10">{word.text}</span>

                      {/* Scroll-drawn hairline underline directly beneath display/emotiq words */}
                      {isExpressive && (
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute right-0 -bottom-[0.06em] left-0 h-[1.5px] origin-left will-change-transform ${
                            word.variant === "emotiq"
                              ? "bg-accent/80"
                              : "bg-ink/35"
                          }`}
                          style={{
                            transform: `scaleX(${underlineScale.toFixed(3)})`,
                          }}
                        />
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