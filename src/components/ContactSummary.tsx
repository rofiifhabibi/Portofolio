"use client";

import Link from "next/link";
import { PORTFOLIO_PROFILE, SOCIAL_LINKS } from "@/data/portfolio";
import { AsciiMiniWidget } from "./AsciiMiniWidget";
import { AsciiScrambleText } from "./AsciiScrambleText";
import { AsciiTrinket } from "./AsciiTrinket";

export function ContactSummary() {
  return (
    <section id="contact" className="relative w-full py-16 sm:py-20">
      <div className="w-full px-5 sm:px-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-5">
          <div>
            <p className="mb-1.5 font-mono text-[11px] tracking-[0.16em] text-accent uppercase">
              04 · Contact
            </p>
            <h2 className="text-3xl tracking-tight text-ink sm:text-4xl">
              <span className="font-display font-normal tracking-wide">
                <AsciiScrambleText text="Let's Work " />
              </span>
              <span className="font-emotiq font-normal tracking-wide text-accent">
                <AsciiScrambleText text="Together" />
              </span>
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <AsciiTrinket variant="pulse" className="hidden sm:inline-block" />
            <AsciiMiniWidget type="signal" className="hidden sm:block" />
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-8 rounded-lg border border-rule bg-surface/85 p-6 sm:p-8 lg:flex-row lg:items-center">
          <div>
            <p className="mb-2 font-mono text-xs tracking-widest text-accent uppercase">
              {PORTFOLIO_PROFILE.availability}
            </p>
            <p className="max-w-[52ch] text-sm leading-relaxed text-muted sm:text-base">
              Have a project, a role, or an idea worth building? Reach out — the
              full contact page has a message composer and every channel.
            </p>
            <p className="mt-3 font-mono text-xs text-muted">
              {PORTFOLIO_PROFILE.location} ·{" "}
              <span className="text-ink">{PORTFOLIO_PROFILE.email}</span>
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-md border border-accent bg-accent px-6 py-3 font-mono text-xs font-semibold tracking-wider text-[#090a09] uppercase transition-opacity hover:opacity-90"
            >
              <span>Get In Touch</span>
              <span>-&gt;</span>
            </Link>
            <div className="flex flex-wrap gap-2">
              {SOCIAL_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-md border border-rule bg-paper px-3 py-2 font-mono text-[11px] text-muted transition-colors hover:border-accent hover:text-accent"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}