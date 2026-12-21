"use client";

import { useEffect } from "react";
import { CertificateItem } from "@/data/portfolio";

interface CertificatePdfModalProps {
  cert: CertificateItem | null;
  onClose: () => void;
}

/**
 * Clean, distraction-free certificate modal overlay.
 * Uses the pre-rendered page image when available so browser PDF toolbars never appear.
 * Press ESC or click outside the certificate to close.
 */
export function CertificatePdfModal({
  cert,
  onClose,
}: CertificatePdfModalProps) {
  useEffect(() => {
    if (!cert) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [cert, onClose]);

  if (!cert || (!cert.previewUrl && !cert.fileUrl)) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={cert.title}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090a09]/88 p-4 backdrop-blur-sm sm:p-8"
    >
      {cert.previewUrl ? (
        <div
          onClick={(e) => e.stopPropagation()}
          className="max-h-[88vh] max-w-5xl overflow-hidden rounded-lg border border-rule bg-[#111413] shadow-2xl"
        >
          <img
            src={cert.previewUrl}
            alt={cert.title}
            className="block max-h-[88vh] w-auto max-w-full object-contain"
          />
        </div>
      ) : (
        <div
          onClick={(e) => e.stopPropagation()}
          className="h-[88vh] w-full max-w-5xl overflow-hidden rounded-lg border border-rule bg-[#111413] shadow-2xl"
        >
          <iframe
            src={`${cert.fileUrl}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
            title={cert.title}
            className="h-full w-full border-0"
          />
        </div>
      )}
    </div>
  );
}
