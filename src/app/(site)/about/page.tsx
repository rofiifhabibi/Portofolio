import type { Metadata } from "next";
import { AboutSection } from "@/components/AboutSection";

export const metadata: Metadata = {
  title: "About — Muhammad Rofiif Arifian",
  description:
    "Philosophy, practice, principles, and engineering stack behind the portfolio.",
};

export default function AboutPage() {
  return <AboutSection />;
}