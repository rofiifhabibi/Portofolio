"use client";

import { AboutSummary } from "./AboutSummary";
import { AsciiScrambleText } from "./AsciiScrambleText";
import { AsciiTrinket } from "./AsciiTrinket";
import { CertificateSummary } from "./CertificateSummary";
import { ContactSummary } from "./ContactSummary";
import { EmeraldRaysBg } from "./EmeraldRaysBg";
import { GitHubActivity } from "./GitHubActivity";
import { PORTFOLIO_PROFILE } from "@/data/portfolio";
import { ProjectSummary } from "./ProjectSummary";
import { SupabaseAsciiStrip } from "./SupabaseAsciiStrip";

export function PortfolioShell() {
  return (
    <>
      {/* HOME / HERO: Asymmetric 12-col Full-Viewport + Subtle Airy ASCII Accent */}
      <section
        id="home"
        className="relative flex min-h-[calc(100vh-53px)] w-full flex-col justify-between overflow-hidden pt-8 pb-4 sm:pt-10 sm:pb-6"
      >
        <div className="absolute inset-0 z-0 [mask-image:linear-gradient(to_bottom,black_62%,transparent_100%)]">
          <EmeraldRaysBg />
        </div>

        <div className="relative z-10 my-auto w-full px-5 py-8 sm:px-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            {/* Left 8 cols: Balanced Centered Hero Typography */}
            <div className="lg:col-span-8">
              <div className="mb-4 flex items-center gap-3">
                <p className="font-mono text-xs font-medium tracking-[0.2em] text-accent uppercase">
                  {PORTFOLIO_PROFILE.role}
                </p>
                <AsciiTrinket variant="constellation" className="hidden sm:inline-block" />
              </div>
              <h1 className="mb-5 max-w-[17ch] text-4xl leading-[1.08] text-ink sm:text-5xl lg:text-6xl xl:text-[4rem]">
                <span className="font-display font-normal tracking-wide">
                  <AsciiScrambleText text="Clarity through " />
                </span>
                <span className="font-emotiq font-normal tracking-wide text-accent">
                  <AsciiScrambleText text="structure, craft," />
                </span>{" "}
                <span className="font-display font-normal tracking-wide">
                  <AsciiScrambleText text="and serverless systems." />
                </span>
              </h1>
              <p className="max-w-[54ch] text-base leading-[1.65] text-muted sm:text-lg">
                {PORTFOLIO_PROFILE.tagline}
              </p>
            </div>

            {/* Right 4 cols: Stacked Mint Badge + CTA + Meta */}
            <div className="flex flex-col items-start gap-6 lg:col-span-4 lg:items-end lg:text-right">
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
        <div className="relative z-10 mt-8 w-full opacity-80">
          <SupabaseAsciiStrip scene="hero" rows={3} />
        </div>
      </section>

      {/* ABOUT: summary — full page at /about */}
      <AboutSummary />

      {/* PROJECT: summary — full page at /project */}
      <ProjectSummary />

      {/* GITHUB: live public activity & contributions */}
      <GitHubActivity />

      {/* CERTIFICATE: summary — full page at /certificate */}
      <CertificateSummary />

      {/* CONTACT: summary — full page at /contact */}
      <ContactSummary />
    </>
  );
}