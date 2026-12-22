"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ProjectItem, PROJECTS } from "@/data/portfolio";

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

interface CollageCardProps {
  project: ProjectItem;
  tall?: boolean;
}

function EditorialProjectCard({ project, tall = false }: CollageCardProps) {
  return (
    <Link
      href="/project"
      className={`group relative flex w-full flex-col justify-between overflow-hidden rounded-sm border border-rule bg-surface p-5 transition-all duration-300 hover:border-accent/65 hover:bg-[#141a17] sm:p-6 ${
        tall ? "aspect-[3/4]" : "aspect-[4/3]"
      }`}
    >
      {/* Subtle emerald ambient light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(circle at 22% 18%, rgba(62, 207, 142, 0.14), rgba(62, 207, 142, 0.02) 52%, transparent 80%)",
        }}
      />
      {/* Fine Swiss grid texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(62, 207, 142, 0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(62, 207, 142, 0.25) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      <div className="relative z-10 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] uppercase sm:text-[11px]">
        <span className="text-accent">
          {project.index} · {project.category}
        </span>
        <span className="text-muted tabular-nums">{project.year}</span>
      </div>

      <div className="relative z-10 my-auto py-4">
        <h3
          className={`font-display leading-[1.02] font-normal tracking-wide text-ink uppercase transition-colors group-hover:text-accent ${
            tall ? "text-2xl sm:text-3xl lg:text-4xl" : "text-xl sm:text-2xl"
          }`}
        >
          {project.title}
        </h3>
        {tall && (
          <p className="mt-3 line-clamp-3 font-sans text-xs leading-relaxed text-muted sm:text-sm">
            {project.summary}
          </p>
        )}
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-rule/80 pt-3 font-mono text-[10px] tracking-[0.14em] text-muted uppercase">
        <span className="truncate">{project.client}</span>
        <span className="shrink-0 text-accent transition-transform duration-200 group-hover:translate-x-1">
          -&gt;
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

  // Phase 2: Tilted 3-column editorial collage glides ONLY with scroll (no auto-loop)
  const cardsProgress = reducedMotion
    ? 1
    : easeOutCubic(segmentProgress(effectiveProgress, 0.44, 0.72));
  const scrollGlide = reducedMotion
    ? 0
    : segmentProgress(effectiveProgress, 0.44, 1.0) - 0.5; // -0.5 -> +0.5
  const cardsOpacity = cardsProgress;
  const cardsScale = 0.92 + cardsProgress * 0.08;
  const col1Shift = scrollGlide * 80;
  const col2Shift = scrollGlide * -95;
  const col3Shift = scrollGlide * 100;
  const col4Shift = scrollGlide * -85;

  // Footer archive link fades in near the end
  const ctaProgress = reducedMotion
    ? 1
    : easeOutCubic(segmentProgress(effectiveProgress, 0.66, 0.86));

  const percent = Math.round(effectiveProgress * 100);
  const hintOpacity = clamp01(1 - segmentProgress(effectiveProgress, 0.78, 0.94));

  // 4 dense columns × 3 cards so the rotated collage fills every corner edge-to-edge
  const col1 = [PROJECTS[0], PROJECTS[2], PROJECTS[1]];
  const col2 = [PROJECTS[1], PROJECTS[3], PROJECTS[0]];
  const col3 = [PROJECTS[3], PROJECTS[0], PROJECTS[2]];
  const col4 = [PROJECTS[2], PROJECTS[1], PROJECTS[3]];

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

        {/* Phase 2: Static-when-idle, scroll-linked tilted 3-column collage */}
        <div
          className="relative z-10 flex h-full w-full flex-col items-center justify-center will-change-[opacity,transform]"
          style={{
            opacity: cardsOpacity,
            transform: `scale(${cardsScale.toFixed(4)})`,
            pointerEvents: cardsOpacity > 0.25 ? "auto" : "none",
          }}
        >
          <div className="relative flex h-full w-full items-center justify-center overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_6%,black_94%,transparent)]">
            <div className="grid w-[148%] shrink-0 -rotate-[15deg] grid-cols-2 gap-4 sm:w-[138%] sm:gap-5 md:grid-cols-3 lg:w-[128%] lg:-rotate-[18deg] lg:grid-cols-4 lg:gap-5">
              {/* Column 1 */}
              <div
                className="flex flex-col gap-4 will-change-transform sm:gap-5"
                style={{
                  transform: `translate3d(0, ${col1Shift.toFixed(1)}px, 0)`,
                }}
              >
                {col1.map((project, idx) => (
                  <EditorialProjectCard
                    key={`c1-${project.id}-${idx}`}
                    project={project}
                    tall={idx === 1}
                  />
                ))}
              </div>

              {/* Column 2 */}
              <div
                className="flex -mt-16 flex-col gap-4 will-change-transform sm:gap-5"
                style={{
                  transform: `translate3d(0, ${col2Shift.toFixed(1)}px, 0)`,
                }}
              >
                {col2.map((project, idx) => (
                  <EditorialProjectCard
                    key={`c2-${project.id}-${idx}`}
                    project={project}
                    tall={idx === 0}
                  />
                ))}
              </div>

              {/* Column 3 */}
              <div
                className="hidden -mt-8 flex-col gap-4 will-change-transform sm:gap-5 md:flex"
                style={{
                  transform: `translate3d(0, ${col3Shift.toFixed(1)}px, 0)`,
                }}
              >
                {col3.map((project, idx) => (
                  <EditorialProjectCard
                    key={`c3-${project.id}-${idx}`}
                    project={project}
                    tall={idx === 1}
                  />
                ))}
              </div>

              {/* Column 4 (desktop) */}
              <div
                className="hidden -mt-20 flex-col gap-4 will-change-transform sm:gap-5 lg:flex"
                style={{
                  transform: `translate3d(0, ${col4Shift.toFixed(1)}px, 0)`,
                }}
              >
                {col4.map((project, idx) => (
                  <EditorialProjectCard
                    key={`c4-${project.id}-${idx}`}
                    project={project}
                    tall={idx === 2}
                  />
                ))}
              </div>
            </div>
          </div>

          <div
            className="absolute right-0 bottom-10 left-0 z-20 flex justify-center px-5 will-change-opacity sm:px-10"
            style={{ opacity: ctaProgress }}
          >
            <Link
              href="/project"
              className="group inline-flex items-center gap-2.5 rounded-sm bg-paper/85 px-4 py-2 font-mono text-xs tracking-[0.2em] text-muted uppercase backdrop-blur-sm transition-colors hover:text-accent"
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