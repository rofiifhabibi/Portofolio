"use client";

import Link from "next/link";
import { PROJECTS } from "@/data/portfolio";
import { AsciiMiniWidget } from "./AsciiMiniWidget";
import { AsciiScrambleText } from "./AsciiScrambleText";
import { AsciiTrinket } from "./AsciiTrinket";
import { CardCmatrixOverlay } from "./CardCmatrixOverlay";

const FEATURED_COUNT = 2;

export function ProjectSummary() {
  const featured = PROJECTS.slice(0, FEATURED_COUNT);

  return (
    <section id="project" className="relative w-full border-b border-rule py-16 sm:py-20">
      <div className="w-full px-5 sm:px-10">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6 pb-4">
          <div>
            <div className="mb-2 flex items-center gap-3">
              <p className="font-mono text-[11px] tracking-[0.16em] text-accent uppercase">
                02 · Selected Works
              </p>
              <AsciiTrinket variant="constellation" />
            </div>
            <h2 className="text-3xl tracking-tight text-ink sm:text-4xl">
              <span className="font-display font-normal tracking-wide">
                <AsciiScrambleText text="Featured " />
              </span>
              <span className="font-emotiq font-normal tracking-wide text-accent">
                <AsciiScrambleText text="Projects" />
              </span>
            </h2>
          </div>
          <AsciiMiniWidget type="pacman" className="hidden sm:block" />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {featured.map((project) => (
            <a
              key={project.id}
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative flex flex-col justify-between overflow-hidden rounded-lg border border-rule bg-surface/85 p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/50 hover:bg-[#151a18]"
            >
              <CardCmatrixOverlay />
              <div className="relative z-10">
                <div className="mb-5 flex items-center justify-between font-mono text-xs">
                  <span className="text-accent">
                    {project.index} · {project.category}
                  </span>
                  <span className="text-muted tabular-nums">{project.year}</span>
                </div>
                <h3 className="mb-3 text-2xl font-semibold tracking-tight text-ink">
                  <AsciiScrambleText text={project.title} />
                </h3>
                <p className="mb-6 text-sm leading-relaxed text-muted">
                  {project.summary}
                </p>
              </div>
              <div className="relative z-10 flex items-center justify-between pt-2 font-mono text-xs text-muted">
                <span>{project.client}</span>
                <span className="text-accent transition-transform group-hover:translate-x-1">
                  Open -&gt;
                </span>
              </div>
            </a>
          ))}
        </div>

        <div className="mt-8 flex items-center justify-center gap-6">
          <AsciiTrinket variant="crosshair" className="hidden sm:inline-block" />
          <Link
            href="/project"
            className="inline-flex items-center gap-2 rounded-md border border-rule bg-paper px-6 py-3 font-mono text-xs tracking-[0.14em] text-ink uppercase transition-colors hover:border-accent hover:text-accent"
          >
            <span>View All {PROJECTS.length} Projects</span>
            <span>-&gt;</span>
          </Link>
          <AsciiTrinket variant="crosshair" className="hidden sm:inline-block" />
        </div>
      </div>
    </section>
  );
}