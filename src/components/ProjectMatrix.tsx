"use client";

import { useState } from "react";
import { PROJECTS, ProjectCategory } from "@/data/portfolio";
import { AsciiMiniWidget } from "./AsciiMiniWidget";
import { AsciiScrambleText } from "./AsciiScrambleText";
import { CardCmatrixOverlay } from "./CardCmatrixOverlay";

const CATEGORIES: ProjectCategory[] = [
  "ALL",
  "INTERFACE",
  "CREATIVE DEV",
  "SYSTEMS",
];

export function ProjectMatrix() {
  const [filter, setFilter] = useState<ProjectCategory>("ALL");

  const filtered =
    filter === "ALL"
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === filter);

  return (
    <section
      id="project"
      className="flex min-h-[calc(100vh-53px)] w-full flex-col justify-center py-16 sm:py-20"
    >
      <div className="w-full px-5 sm:px-10">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6 pb-4">
          <div>
            <p className="mb-2 font-mono text-[11px] tracking-[0.16em] text-accent uppercase">
              02 · Selected Works
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              <AsciiScrambleText text="Project Index" />
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <AsciiMiniWidget type="pacman" className="hidden sm:block" />
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`cursor-pointer rounded-md px-3 py-1.5 font-mono text-[11px] tracking-wider transition-colors ${
                    filter === cat
                      ? "bg-accent font-semibold text-[#090a09]"
                      : "bg-surface text-muted hover:text-ink"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Clean, Normal Borderless Project Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {filtered.map((project) => (
            <a
              key={project.id}
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative flex flex-col justify-between overflow-hidden rounded-lg border border-rule bg-surface p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/50 hover:bg-[#151a18] sm:p-8"
            >
              <CardCmatrixOverlay />
              <div className="relative z-10">
                <div className="mb-5 flex items-center justify-between font-mono text-xs">
                  <span className="text-accent">
                    {project.index} · {project.category}
                  </span>
                  <span className="text-muted tabular-nums">
                    {project.year}
                  </span>
                </div>

                <h3 className="mb-3 text-2xl font-semibold tracking-tight text-ink">
                  <AsciiScrambleText text={project.title} />
                </h3>

                <p className="mb-6 text-sm leading-relaxed text-muted">
                  {project.summary}
                </p>
              </div>

              <div className="relative z-10">
                <div className="mb-5 flex flex-wrap gap-2">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md bg-paper px-2.5 py-1 font-mono text-[11px] text-ink"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2 font-mono text-xs text-muted">
                  <span>
                    {project.client} · {project.metrics}
                  </span>
                  <span className="text-accent transition-transform group-hover:translate-x-1">
                    Open -&gt;
                  </span>
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
