import Image from "next/image";

interface BrandLogoProps {
  className?: string;
}

/**
 * Brand monogram mark matching the user's emerald geometric "M" logo.
 */
export function BrandLogo({ className = "h-9 w-9" }: BrandLogoProps) {
  return (
    <Image
      src="/logo-mark.png"
      alt=""
      width={64}
      height={64}
      priority
      aria-hidden="true"
      className={`object-contain ${className}`}
    />
  );
}
