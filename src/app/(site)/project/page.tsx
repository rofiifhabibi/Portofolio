import type { Metadata } from "next";
import { ProjectMatrix } from "@/components/ProjectMatrix";

export const metadata: Metadata = {
  title: "Project — Muhammad Rofiif Arifian",
  description:
    "Selected works: design systems, generative canvas engines, and serverless web applications.",
};

export default function ProjectPage() {
  return <ProjectMatrix />;
}