"use client";

import { useEffect, useState } from "react";
import { AboutSummary } from "./AboutSummary";
import { AsciiScrambleText } from "./AsciiScrambleText";
import { AsciiTrinket } from "./AsciiTrinket";
import { CertificateSummary } from "./CertificateSummary";
import { ContactSummary } from "./ContactSummary";
import { EmeraldRaysBg } from "./EmeraldRaysBg";
import { ProjectSummary } from "./ProjectSummary";
import { SupabaseAsciiStrip } from "./SupabaseAsciiStrip";

export function PortfolioShell() {
  const [heroReady, setHeroReady] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const reveal = () => setHeroReady(true);

    if (prefersReduced) {
      const id = window.requestAnimationFrame(reveal);
      return () => window.cancelAnimationFrame(id);
    }

    const state = document.documentElement.dataset.entrance;
    if (state === "revealing" || state === "done") {
      const id = window.requestAnimationFrame(reveal);
      return () => window.cancelAnimationFrame(id);
    }

    window.addEventListener("porto:entrance-reveal", reveal, { once: true });

    // Safety fallback so Hero never stays hidden if mounted without SiteEntrance
    const fallback = window.setTimeout(reveal, 5500);

    return () => {
      window.removeEventListener("porto:entrance-reveal", reveal);
      window.clearTimeout(fallback);
    };
  }, []);

  return (
    <>
      {/* HOME / HERO: Asymmetric 12-col Full-Viewport synced with SiteEntrance handoff */}
      <section
        id="home"
        className="relative flex min-h-[calc(100vh-53px)] w-full flex-col justify-between overflow-hidden pt-8 pb-4 sm:pt-10 sm:pb-6"
      >
        <div
          className="absolute inset-0 z-0 [mask-image:linear-gradient(to_bottom,black_62%,transparent_100%)] will-change-[opacity,transform]"
          style={{
            opacity: heroReady ? 1 : 0.15,
            transform: heroReady ? "scale(1)" : "scale(1.08)",
            transition:
              "opacity 1150ms cubic-bezier(0.22, 1, 0.36, 1), transform 1300ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <EmeraldRaysBg />
        </div>

        <div className="relative z-10 my-auto w-full px-5 py-8 sm:px-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            {/* Left 8 cols: Staggered blur-to-sharp reveal */}
            <div className="lg:col-span-8">
              <div
                className="mb-4 flex items-center gap-3 will-change-[opacity,transform,filter]"
                style={{
                  opacity: heroReady ? 1 : 0,
                  transform: heroReady
                    ? "translate3d(0, 0, 0)"
                    : "translate3d(0, 22px, 0)",
                  filter: heroReady ? "blur(0px)" : "blur(6px)",
                  transition:
                    "opacity 700ms cubic-bezier(0.22, 1, 0.36, 1) 100ms, transform 800ms cubic-bezier(0.22, 1, 0.36, 1) 100ms, filter 750ms ease 100ms",
                }}
              >
                <p className="font-mono text-xs font-medium tracking-[0.2em] text-accent uppercase">
                  SIJA STUDENT · SMK N 2 DEPOK SLEMAN
                </p>
                <AsciiTrinket variant="constellation" className="hidden sm:inline-block" />
              </div>
              <h1
                className="mb-5 max-w-full text-[clamp(1.65rem,5.7vw,2.65rem)] leading-[1.08] text-ink will-change-[opacity,transform,filter] sm:text-5xl lg:max-w-[20ch] lg:text-[2.95rem] xl:text-[3.4rem]"
                style={{
                  opacity: heroReady ? 1 : 0,
                  transform: heroReady
                    ? "translate3d(0, 0, 0)"
                    : "translate3d(0, 28px, 0)",
                  filter: heroReady ? "blur(0px)" : "blur(8px)",
                  transition:
                    "opacity 800ms cubic-bezier(0.22, 1, 0.36, 1) 220ms, transform 900ms cubic-bezier(0.22, 1, 0.36, 1) 220ms, filter 850ms ease 220ms",
                }}
              >
                <span className="block font-display font-normal tracking-wide">
                  <AsciiScrambleText text="EXPLORING REAL" />
                </span>
                <span className="mb-0.5 block font-emotiq font-normal leading-[1.12] tracking-wide text-accent sm:mb-1">
                  <AsciiScrambleText text="NETWORKS, SECURITY," />
                </span>
                <span className="block font-display font-normal tracking-wide">
                  <AsciiScrambleText text="AND PRACTICAL" />
                </span>
                <span className="block font-display font-normal tracking-wide">
                  <AsciiScrambleText text="DEPLOYS." />
                </span>
              </h1>
              <p
                className="max-w-[54ch] text-base leading-[1.65] text-pretty text-muted will-change-[opacity,transform] sm:text-lg"
                style={{
                  opacity: heroReady ? 1 : 0,
                  transform: heroReady
                    ? "translate3d(0, 0, 0)"
                    : "translate3d(0, 20px, 0)",
                  transition:
                    "opacity 800ms cubic-bezier(0.22, 1, 0.36, 1) 360ms, transform 850ms cubic-bezier(0.22, 1, 0.36, 1) 360ms",
                }}
              >
                Studying DevOps, sysadmin, and cybersecurity, learning through real server setups.
              </p>
            </div>

            {/* Right 4 cols: Stacked Mint Badge + CTA */}
            <div
              className="flex flex-col items-start gap-6 will-change-[opacity,transform] lg:col-span-4 lg:items-end lg:text-right"
              style={{
                opacity: heroReady ? 1 : 0,
                transform: heroReady
                  ? "translate3d(0, 0, 0)"
                  : "translate3d(0, 26px, 0)",
                transition:
                  "opacity 820ms cubic-bezier(0.22, 1, 0.36, 1) 420ms, transform 900ms cubic-bezier(0.22, 1, 0.36, 1) 420ms",
              }}
            >
              <div className="inline-flex flex-col items-start font-mono text-lg leading-none font-medium tracking-wider sm:text-xl lg:items-end">
                <span className="bg-[#3ecf8e] px-2.5 py-1 text-[#090a09]">
                  ROFIIF
                </span>
                <span className="bg-[#3ecf8e] px-2.5 py-1 text-[#090a09]">
                  PORTFOLIO
                </span>
                <span className="border border-rule bg-paper/80 px-2.5 py-1 text-ink">
                  26
                </span>
              </div>

              <a
                href="/project"
                className="inline-flex items-center justify-center rounded-md border border-rule bg-paper/80 px-6 py-3 font-mono text-xs tracking-[0.14em] text-ink uppercase transition-colors hover:border-[#3ecf8e] hover:text-[#3ecf8e]"
              >
                EXPLORE PROJECTS
              </a>
            </div>
          </div>
        </div>

        {/* Sleek, Airy Edge-to-Edge ASCII Accent */}
        <div
          className="relative z-10 mt-8 w-full will-change-[opacity,transform]"
          style={{
            opacity: heroReady ? 0.8 : 0,
            transform: heroReady
              ? "translate3d(0, 0, 0)"
              : "translate3d(0, 16px, 0)",
            transition:
              "opacity 900ms cubic-bezier(0.22, 1, 0.36, 1) 540ms, transform 950ms cubic-bezier(0.22, 1, 0.36, 1) 540ms",
          }}
        >
          <SupabaseAsciiStrip scene="hero" rows={3} />
        </div>
      </section>

      {/* ABOUT: summary — full page at /about */}
      <AboutSummary />

      {/* PROJECT: summary — full page at /project */}
      <ProjectSummary />

      {/* CERTIFICATE: summary — full page at /certificate */}
      <CertificateSummary />

      {/* CONTACT: summary — full page at /contact */}
      <ContactSummary />
    </>
  );
}