import type { Metadata } from "next";
import { CertificateSection } from "@/components/CertificateSection";

export const metadata: Metadata = {
  title: "Certificate — Muhammad Rofiif Arifian",
  description:
    "Certificates and recognition in cloud, frontend engineering, and digital typography.",
};

export default function CertificatePage() {
  return <CertificateSection />;
}