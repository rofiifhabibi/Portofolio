import { useId } from "react";

interface BrandLogoProps {
  className?: string;
}

/**
 * 3D faceted geometric monogram derived from the user's sketch and reference.
 */
export function BrandLogo({ className = "h-9 w-9" }: BrandLogoProps) {
  const uid = useId().replace(/:/g, "");
  const brightId = `${uid}-bright`;
  const midId = `${uid}-mid`;
  const shadowId = `${uid}-shadow`;

  return (
    <svg
      viewBox="0 0 128 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient
          id={brightId}
          x1="24"
          y1="20"
          x2="104"
          y2="108"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#a7f3d0" />
          <stop offset="45%" stopColor="#3ecf8e" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
        <linearGradient
          id={midId}
          x1="64"
          y1="20"
          x2="64"
          y2="108"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#3ecf8e" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        <linearGradient
          id={shadowId}
          x1="30"
          y1="20"
          x2="98"
          y2="108"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#155e43" />
          <stop offset="100%" stopColor="#0a2e20" />
        </linearGradient>
      </defs>

      {/* Left Pillar */}
      <path d="M24 20H31V108H24V20Z" fill={`url(#${brightId})`} />
      <path d="M31 20L38 35V108H31V20Z" fill={`url(#${shadowId})`} />

      {/* Left-to-Center Stepped Diagonal */}
      <path
        d="M24 20H31L66 55V71L61 77V95L64 108L56 95V75L61 69V58L24 20Z"
        fill={`url(#${brightId})`}
      />
      <path
        d="M31 32L56 58V69L51 75V92L64 108L48 89V64L31 44V32Z"
        fill={`url(#${shadowId})`}
      />

      {/* Center-to-Right Diagonal */}
      <path d="M64 89L97 20V35L64 108V89Z" fill={`url(#${brightId})`} />
      <path d="M64 108L97 35V50L69 102L64 108Z" fill={`url(#${shadowId})`} />

      {/* Right Pillar */}
      <path d="M90 35L97 20V108H90V35Z" fill={`url(#${midId})`} />
      <path d="M97 20H104V108H97V20Z" fill={`url(#${shadowId})`} />
    </svg>
  );
}
