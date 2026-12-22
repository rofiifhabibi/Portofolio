"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PROJECTS } from "@/data/portfolio";

const PLACEHOLDER_CARDS = Array.from({ length: 6 }, (_, i) => i);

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

function UniformProjectCard({ copyKey }: { copyKey: string }) {
  return (
    <Link
      href="/project"
      className="group relative flex w-[250px] shrink-0 flex-col overflow-hidden rounded-lg border border-rule bg-surface transition-colors duration-200 hover:border-accent/55 hover:bg-[#141917] sm:w-[320px] lg:w-[380px]"
    >
      {/* Uniform visual image placeholder */}
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-rule bg-[#0d110f]">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-70 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background:
              "radial-gradient(circle at 50% 42%, rgba(62, 207, 142, 0.16), rgba(62, 207, 142, 0.03) 48%, transparent 75%)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(62, 207, 142, 0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(62, 207, 142, 0.22) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
        <div className="relative z-10 flex h-full w-full flex-col items-center justify-center gap-2 font-mono">
          <span className="text-lg tracking-[0.2em] text-accent/70 transition-transform duration-300 group-hover:scale-110">
            [+]
          </span>
          <span className="text-[10px] tracking-[0.22em] text-muted uppercase">
            Project Preview
          </span>
        </div>
      </div>

      {/* Minimal uniform caption bar */}
      <div className="flex items-center justify-between px-4 py-3 font-mono text-[11px] tracking-[0.14em] uppercase">
        <span className="text-ink/85">Project Showcase</span>
        <span className="text-muted tabular-nums" data-card={copyKey}>
          16:10
        </span>
      </div>
    </Link>
  );
}

export function ProjectSummary() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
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
      if (Math.abs(next - progressRef.current) >= 0.0005) {
        progressRef.current = next;
        setProgress(next);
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

  const effectiveProgress = reducedMotion ? 1 : progress;

  // Phase 1: "Project" title enters (0 -> 0.24), holds (0.24 -> 0.38), zooms out & disappears (0.38 -> 0.56)
  const titleIn = easeOutCubic(segmentProgress(effectiveProgress, 0.0, 0.24));
  const titleOut = easeOutCubic(segmentProgress(effectiveProgress, 0.38, 0.56));
  const titleOpacity = reducedMotion ? 0 : titleIn * (1 - titleOut);
  const titleScale = reducedMotion ? 1 : 0.86 + titleIn * 0.14 + titleOut * 0.3;
  const titleBlur = reducedMotion ? 0 : (1 - titleIn) * 10 + titleOut * 10;
  const titleTracking = reducedMotion
    ? "0.04em"
    : `${(0.16 - titleIn * 0.12 + titleOut * 0.08).toFixed(3)}em`;

  // Phase 2: Tilted double-row cards appear AFTER "Project" exits (0.46 -> 0.74)
  const cardsProgress = reducedMotion
    ? 1
    : easeOutCubic(segmentProgress(effectiveProgress, 0.46, 0.74));
  const cardsOpacity = cardsProgress;
  const cardsTranslateY = (1 - cardsProgress) * 44;
  const cardsScale = 0.94 + cardsProgress * 0.06;

  // Footer archive link fades in near the end
  const ctaProgress = reducedMotion
    ? 1
    : easeOutCubic(segmentProgress(effectiveProgress, 0.68, 0.86));

  const percent = Math.round(effectiveProgress * 100);
  const hintOpacity = clamp01(1 - segmentProgress(effectiveProgress, 0.78, 0.94));

  return (
    <section
      id="project"
      ref={sectionRef}
      className="relative w-full border-b border-rule"
      style={reducedMotion ? undefined : { height: "230vh" }}
    >
      <div
        className={
          reducedMotion
            ? "relative flex w-full flex-col justify-center overflow-hidden py-20 sm:py-24"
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
        {/* Phase 1: Centered monumental "Project" word that appears then disappears */}
        {!reducedMotion && (
          <div
            aria-hidden={titleOpacity < 0.05}
            className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-5 select-none"
            style={{
              opacity: titleOpacity,
              transform: `scale(${titleScale.toFixed(4)})`,
              filter: titleBlur > 0.1 ? `blur(${titleBlur.toFixed(2)}px)` : "none",
            }}
          >
            <h2
              className="text-center font-display text-[clamp(3.6rem,14vw,11rem)] leading-none font-normal text-ink uppercase"
              style={{ letterSpacing: titleTracking }}
            >
              Project
            </h2>
          </div>
        )}

        {/* Phase 2: Tilted double-row card marquee revealed after "Project" fades */}
        <div
          className="relative z-10 w-full will-change-[opacity,transform]"
          style={{
            opacity: cardsOpacity,
            transform: `translate3d(0, ${cardsTranslateY.toFixed(2)}px, 0) scale(${cardsScale.toFixed(4)})`,
            pointerEvents: cardsOpacity > 0.25 ? "auto" : "none",
          }}
        >
          <div className="marquee-stage relative w-full overflow-hidden py-10 sm:py-14 [mask-image:linear-gradient(to_right,transparent,black_7%,black_93%,transparent)]">
            <div className="flex rotate-[-3.5deg] scale-[1.06] flex-col gap-5 sm:gap-6">
              {/* Top row — moves to the RIGHT */}
              <div
                className={`flex w-max gap-5 will-change-transform sm:gap-6 ${
                  reducedMotion ? "" : "animate-marquee-right"
                }`}
              >
                {PLACEHOLDER_CARDS.map((id) => (
                  <UniformProjectCard key={`top-a-${id}`} copyKey={`top-a-${id}`} />
                ))}
                {PLACEHOLDER_CARDS.map((id) => (
                  <UniformProjectCard key={`top-b-${id}`} copyKey={`top-b-${id}`} />
                ))}
              </div>

              {/* Bottom row — moves to the LEFT */}
              <div
                className={`flex w-max gap-5 will-change-transform sm:gap-6 ${
                  reducedMotion ? "" : "animate-marquee-left"
                }`}
              >
                {PLACEHOLDER_CARDS.map((id) => (
                  <UniformProjectCard key={`bot-a-${id}`} copyKey={`bot-a-${id}`} />
                ))}
                {PLACEHOLDER_CARDS.map((id) => (
                  <UniformProjectCard key={`bot-b-${id}`} copyKey={`bot-b-${id}`} />
                ))}
              </div>
            </div>
          </div>

          <div
            className="mt-6 flex justify-center px-5 will-change-opacity sm:mt-8 sm:px-10"
            style={{ opacity: ctaProgress }}
          >
            <Link
              href="/project"
              className="group inline-flex items-center gap-2.5 font-mono text-xs tracking-[0.2em] text-muted uppercase transition-colors hover:text-accent"
            >
              <span>View All {PROJECTS.length} Projects</span>
              <span className="transition-transform duration-200 group-hover:translate-x-1">
                -&gt;
              </span>
            </Link>
          </div>
        </div>

        {/* Hairline scroll progress cue */}
        {!reducedMotion && (
          <div className="pointer-events-none absolute right-0 bottom-0 left-0 z-30 px-5 pb-4 sm:px-10 lg:px-14">
            <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
              <span style={{ opacity: hintOpacity }}>Scroll to explore</span>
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