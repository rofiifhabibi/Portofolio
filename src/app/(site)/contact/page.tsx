import type { Metadata } from "next";
import { TransmissionSection } from "@/components/TransmissionSection";

export const metadata: Metadata = {
  title: "Contact — Muhammad Rofiif Arifian",
  description:
    "Start a conversation: direct email, social directory, and serverless message composer.",
};

export default function ContactPage() {
  return <TransmissionSection />;
}