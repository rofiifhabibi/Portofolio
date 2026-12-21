"use client";

interface SwissGridOverlayProps {
  visible: boolean;
}

/**
 * Renders a 12-column (desktop) / 4-column (mobile) International Typographic Style
 * structural grid overlay across the viewport so visitors can inspect alignment.
 */
export function SwissGridOverlay({ visible }: SwissGridOverlayProps) {
  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 w-full px-4 sm:px-8"
    >
      <div className="grid h-full grid-cols-4 gap-4 sm:grid-cols-12 sm:gap-5">
        {Array.from({ length: 12 }).map((_, index) => (
          <div
            key={index}
            className={`relative h-full border-x border-accent/20 bg-accent/[0.025] ${
              index >= 4 ? "hidden sm:block" : ""
            }`}
          >
            <span className="absolute top-16 left-1 font-mono text-[9px] tracking-widest text-accent/60">
              {String(index + 1).padStart(2, "0")}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
