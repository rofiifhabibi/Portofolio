"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CertificateItem, CERTIFICATES } from "@/data/portfolio";
import { AsciiMiniWidget } from "./AsciiMiniWidget";
import { AsciiScrambleText } from "./AsciiScrambleText";
import { AsciiTrinket } from "./AsciiTrinket";
import { CardCmatrixOverlay } from "./CardCmatrixOverlay";
import { CertificatePdfModal } from "./CertificatePdfModal";

const FEATURED_COUNT = 2;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function CertificateSummary() {
  const featured = CERTIFICATES.slice(0, FEATURED_COUNT);
  const sectionRef = useRef<HTMLElement>(null);
  const [activeCert, setActiveCert] = useState<CertificateItem | null>(null);
  const [offset, setOffset] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      setReducedMotion(media.matches);
      if (media.matches) setOffset(0);
    };
    syncMotion();
    media.addEventListener("change", syncMotion);

    let rafId = 0;

    const update = () => {
      rafId = 0;
      if (media.matches) return;
      const el = sectionRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const viewCenter = window.innerHeight * 0.5;
      const elCenter = rect.top + rect.height * 0.5;
      const norm = clamp((viewCenter - elCenter) / (window.innerHeight * 0.75), -1, 1);
      setOffset((prev) => (Math.abs(prev - norm) < 0.001 ? prev : norm));
    };

    const schedule = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      media.removeEventListener("change", syncMotion);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const p = reducedMotion ? 0 : offset;

  return (
    <section
      id="certificate"
      ref={sectionRef}
      className="relative w-full overflow-x-clip border-b border-rule bg-surface/35 py-20 sm:py-28"
    >
      {/* Far background parallax watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center overflow-hidden select-none"
      >
        <span
          className="whitespace-nowrap font-display text-[clamp(4.5rem,16vw,14rem)] leading-none tracking-wider text-ink/[0.03] will-change-transform"
          style={{
            transform: `translate3d(${(p * -12).toFixed(2)}%, ${(p * 22).toFixed(1)}px, 0)`,
          }}
        >
          CREDENTIALS · VERIFIED · 2026
        </span>
      </div>

      {/* Subtle opposing emerald parallax glow */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 will-change-transform"
          style={{
            background:
              "radial-gradient(ellipse 46% 42% at 50% 50%, rgba(62, 207, 142, 0.09), transparent 72%)",
            transform: `translate3d(${(p * 42).toFixed(1)}px, ${(p * -36).toFixed(1)}px, 0)`,
          }}
        />
      )}

      <div className="relative z-10 w-full px-5 sm:px-10">
        <div
          className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-5 will-change-transform sm:mb-12"
          style={{
            transform: `translate3d(0, ${(p * -14).toFixed(1)}px, 0)`,
          }}
        >
          <div>
            <div className="mb-1.5 flex items-center gap-3">
              <p className="font-mono text-[11px] tracking-[0.16em] text-accent uppercase">
                03 · Credentials
              </p>
              <AsciiTrinket variant="constellation" className="hidden sm:inline-block" />
            </div>
            <h2 className="text-3xl tracking-tight text-ink sm:text-4xl">
              <span className="font-display font-normal tracking-wide">
                <AsciiScrambleText text="Recent " />
              </span>
              <span className="font-emotiq font-normal tracking-wide text-accent">
                <AsciiScrambleText text="Certificates" />
              </span>
            </h2>
          </div>
          <AsciiMiniWidget type="radar" className="hidden sm:block" />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-7">
          {featured.map((cert, idx) => {
            // Opposing vertical parallax between left and right certificate cards
            const cardShift = idx % 2 === 0 ? p * -28 : p * 32;
            const imgShift = idx % 2 === 0 ? p * 10 : p * -10;

            return (
              <article
                key={cert.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-lg border border-rule bg-paper/90 p-5 transition-colors hover:border-accent/60 will-change-transform"
                style={{
                  transform: `translate3d(0, ${cardShift.toFixed(1)}px, 0)`,
                }}
              >
                <CardCmatrixOverlay />
                <div className="relative z-10">
                  {cert.previewUrl && (
                    <button
                      type="button"
                      onClick={() => setActiveCert(cert)}
                      aria-label={`Preview ${cert.title}`}
                      className="relative mb-4 flex h-32 w-full cursor-pointer items-center justify-center overflow-hidden rounded-md border border-rule bg-[#111413] p-1.5 sm:h-36"
                    >
                      <img
                        src={cert.previewUrl}
                        alt={`${cert.title} preview`}
                        loading="lazy"
                        className="h-full w-full object-contain transition-transform duration-200 will-change-transform group-hover:scale-[1.06]"
                        style={{
                          transform: `translate3d(0, ${imgShift.toFixed(1)}px, 0) scale(1.04)`,
                        }}
                      />
                    </button>
                  )}
                  <div className="mb-3 flex items-center justify-between font-mono text-[11px]">
                    <span className="text-accent">{cert.code}</span>
                    <span className="rounded-full border border-rule bg-surface px-2.5 py-0.5 text-muted tabular-nums">
                      {cert.year}
                    </span>
                  </div>
                  <h3 className="mb-1.5 text-lg font-semibold tracking-tight text-ink">
                    {cert.title}
                  </h3>
                  <p className="text-sm text-muted">{cert.issuer}</p>
                </div>
                <div className="relative z-10 mt-5 flex items-center justify-between gap-3 border-t border-rule pt-3 font-mono text-[11px] text-muted">
                  <span className="truncate">ID: {cert.credentialId}</span>
                  {cert.fileUrl ? (
                    <button
                      type="button"
                      onClick={() => setActiveCert(cert)}
                      className="shrink-0 cursor-pointer text-accent transition-opacity hover:underline"
                    >
                      View PDF -&gt;
                    </button>
                  ) : (
                    <span className="shrink-0 text-accent">Verified</span>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        <div
          className="mt-12 flex items-center justify-center gap-5 will-change-transform sm:mt-14"
          style={{
            transform: `translate3d(0, ${(p * 12).toFixed(1)}px, 0)`,
          }}
        >
          <Link
            href="/certificate"
            className="inline-flex items-center gap-2 rounded-md border border-rule bg-paper px-6 py-3 font-mono text-xs tracking-[0.14em] text-ink uppercase transition-colors hover:border-accent hover:text-accent"
          >
            <span>View All {CERTIFICATES.length} Certificates</span>
            <span>-&gt;</span>
          </Link>
        </div>
      </div>

      <CertificatePdfModal
        cert={activeCert}
        onClose={() => setActiveCert(null)}
      />
    </section>
  );
}