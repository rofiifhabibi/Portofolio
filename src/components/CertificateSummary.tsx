"use client";

import Link from "next/link";
import { useState } from "react";
import { CertificateItem, CERTIFICATES } from "@/data/portfolio";
import { AsciiMiniWidget } from "./AsciiMiniWidget";
import { AsciiScrambleText } from "./AsciiScrambleText";
import { AsciiTrinket } from "./AsciiTrinket";
import { CardCmatrixOverlay } from "./CardCmatrixOverlay";
import { CertificatePdfModal } from "./CertificatePdfModal";

const FEATURED_COUNT = 2;

export function CertificateSummary() {
  const featured = CERTIFICATES.slice(0, FEATURED_COUNT);
  const [activeCert, setActiveCert] = useState<CertificateItem | null>(null);

  return (
    <section
      id="certificate"
      className="relative w-full border-b border-rule bg-surface/35 py-16 sm:py-20"
    >
      <div className="w-full px-5 sm:px-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-5">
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

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {featured.map((cert) => (
            <article
              key={cert.id}
              className="group relative flex flex-col justify-between overflow-hidden rounded-lg border border-rule bg-paper/90 p-5 transition-colors hover:border-accent/60"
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
                      className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-[1.02]"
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
          ))}
        </div>

        <div className="mt-8 flex items-center justify-center gap-5">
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