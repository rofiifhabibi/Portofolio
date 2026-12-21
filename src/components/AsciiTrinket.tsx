"use client";

import { useEffect, useState } from "react";

export type AsciiTrinketVariant =
  | "constellation"
  | "cascade"
  | "pulse"
  | "crosshair";

interface AsciiTrinketProps {
  variant?: AsciiTrinketVariant;
  className?: string;
}

const FRAMES: Record<AsciiTrinketVariant, string[]> = {
  constellation: ["· ◇ ∘", "∘ ◈ ·", "· ◦ ◇", "+ · ∘"],
  cascade: ["⋮\n·\n∘", "·\n⋮\n◦", "∘\n·\n⋮"],
  pulse: ["· ░ ▒ ░ ·", "· ▒ ▓ ▒ ·", "· ░ ▒ ░ ·", "∘ · ░ · ∘"],
  crosshair: ["+ · +", "· ◈ ·", "+ ∘ +"],
};

/**
 * Lightweight, borderless micro-ASCII ornament ("pernak-pernik")
 * designed to be scattered subtly across corners, dividers, and negative space.
 */
export function AsciiTrinket({
  variant = "constellation",
  className = "",
}: AsciiTrinketProps) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const id = window.setInterval(() => {
      if (!document.hidden) {
        setStep((prev) => (prev + 1) % FRAMES[variant].length);
      }
    }, 900);

    return () => window.clearInterval(id);
  }, [variant]);

  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none inline-block font-mono text-[11px] leading-tight whitespace-pre text-accent/45 select-none ${className}`}
    >
      {FRAMES[variant][step]}
    </span>
  );
}
