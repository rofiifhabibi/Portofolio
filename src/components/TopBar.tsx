"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PORTFOLIO_PROFILE } from "@/data/portfolio";
import { BrandLogo } from "./BrandLogo";

const NAV_ITEMS = [
  { label: "HOME", href: "/" },
  { label: "ABOUT", href: "/about" },
  { label: "PROJECT", href: "/project" },
  { label: "CERTIFICATE", href: "/certificate" },
  { label: "CONTACT", href: "/contact" },
];

export function TopBar() {
  const pathname = usePathname();
  const [navReady, setNavReady] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const reveal = () => setNavReady(true);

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
    const fallback = window.setTimeout(reveal, 5500);

    return () => {
      window.removeEventListener("porto:entrance-reveal", reveal);
      window.clearTimeout(fallback);
    };
  }, []);

  return (
    <header
      className="sticky top-0 z-50 border-b border-rule bg-paper/85 backdrop-blur-md will-change-[opacity,transform]"
      style={{
        opacity: navReady ? 1 : 0,
        transform: navReady
          ? "translate3d(0, 0, 0)"
          : "translate3d(0, -16px, 0)",
        transition:
          "opacity 750ms cubic-bezier(0.22, 1, 0.36, 1) 180ms, transform 800ms cubic-bezier(0.22, 1, 0.36, 1) 180ms",
      }}
    >
      <div className="flex w-full flex-wrap items-center justify-between gap-4 px-5 py-3.5 sm:px-10">
        <Link
          href="/"
          aria-label={PORTFOLIO_PROFILE.monogram}
          className="inline-flex items-center transition-transform duration-200 hover:scale-105"
        >
          <BrandLogo className="h-9 w-9 shrink-0" />
        </Link>

        <nav
          aria-label="Primary"
          className="flex flex-wrap items-center gap-5 font-mono text-xs font-medium tracking-[0.14em] sm:gap-7 sm:text-[13px]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`transition-colors hover:text-accent ${
                  isActive ? "text-accent" : "text-muted"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}