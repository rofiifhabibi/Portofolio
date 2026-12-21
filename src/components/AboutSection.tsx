"use client";

import { CAPABILITIES, PORTFOLIO_PROFILE } from "@/data/portfolio";

export function AboutSection() {
  return (
    <section
      id="about"
      className="flex min-h-[calc(100vh-65px)] w-full flex-col justify-center py-16 sm:py-24"
    >
      <div className="mx-auto w-full max-w-[1160px] px-5 sm:px-10">
        {/* Direct typographic identity statement — no bordered boxes or "About" label */}
        <p className="text-2xl leading-[1.35] font-normal tracking-tight text-ink sm:text-4xl sm:leading-[1.3] lg:text-5xl lg:leading-[1.24]">
          Working at the intersection of structured{" "}
          <span className="font-display tracking-wide text-ink">
            editorial layout
          </span>{" "}
          and modern{" "}
          <span className="font-emotiq tracking-wide text-accent">
            React engineering.
          </span>{" "}
          I build{" "}
          <span className="font-display tracking-wide text-ink">fast,</span>{" "}
          accessible, and enduring{" "}
          <span className="font-display tracking-wide text-ink">
            digital products
          </span>{" "}
          where{" "}
          <span className="font-emotiq tracking-wide text-accent">
            typography, clarity,
          </span>{" "}
          and subtle generative{" "}
          <span className="font-mono text-[0.76em] tracking-[0.12em] text-accent uppercase">
            ASCII
          </span>{" "}
          details replace{" "}
          <span className="font-emotiq tracking-wide text-accent">
            visual noise.
          </span>
        </p>

        {/* Minimal borderless typographic capabilities list */}
        <div className="mt-14 grid grid-cols-1 gap-10 border-t border-rule pt-10 sm:mt-16 md:grid-cols-3">
          {CAPABILITIES.map((cap) => (
            <div key={cap.index}>
              <p className="mb-3 font-mono text-[11px] tracking-[0.16em] text-accent uppercase">
                {cap.index} — {cap.group}
              </p>
              <ul className="space-y-1.5 text-sm leading-relaxed text-muted">
                {cap.items.map((item) => (
                  <li key={item} className="text-ink/85">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="mt-12 font-mono text-xs tracking-[0.14em] text-muted uppercase">
          {PORTFOLIO_PROFILE.location} · {PORTFOLIO_PROFILE.availability}
        </p>
      </div>
    </section>
  );
}