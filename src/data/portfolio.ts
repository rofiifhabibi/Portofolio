export type ProjectCategory = "ALL" | "SYSTEMS" | "INTERFACE" | "CREATIVE DEV";

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  year: string;
  category: Exclude<ProjectCategory, "ALL">;
  client: string;
  format: string;
  summary: string;
  architecture: string;
  stack: string[];
  metrics: string;
  url: string;
}

export interface CertificateItem {
  id: string;
  code: string;
  title: string;
  issuer: string;
  year: string;
  credentialId: string;
  focus: string;
  fileUrl?: string;
  previewUrl?: string;
}

export const PORTFOLIO_PROFILE = {
  monogram: "Muhammad Rofiif Arifian",
  role: "Design Engineer & Frontend Architect",
  location: "Jakarta, Indonesia",
  availability: "Available for Q1/Q2 2026",
  email: "hello@rofiif.dev",
  headline: "Clarity through structure, craft, and serverless systems.",
  tagline:
    "Independent design engineer crafting high-contrast digital interfaces, design systems, and zero-runtime static web architecture.",
  aboutBio:
    "Working at the intersection of structured editorial layout and modern React engineering. I build fast, accessible, and enduring digital products where typography, clarity, and subtle generative ASCII details replace visual noise.",
  principles: [
    {
      code: "01",
      title: "Mathematical Grid",
      description:
        "Every module aligns to a 12-column structural grid. Hierarchy is established through proportion, spacing, and quiet contrast.",
    },
    {
      code: "02",
      title: "Editorial Typography",
      description:
        "Neutral neo-grotesk display paired with tabular monospace metadata for effortless scanning and archival clarity.",
    },
    {
      code: "03",
      title: "Serverless Architecture",
      description:
        "Static-first Next.js builds with zero server runtime—fast, resilient, and deployable to any global edge CDN.",
    },
  ],
};

export const PROJECTS: ProjectItem[] = [
  {
    id: "helvetia-grid",
    index: "01",
    title: "Helvetia Design System",
    year: "2026",
    category: "INTERFACE",
    client: "Zurich Fintech Lab",
    format: "Design System",
    summary:
      "Multi-brand tokenized component library built on strict 4px/8px baseline grids, zero-runtime CSS variables, and WCAG AAA contrast compliance.",
    architecture:
      "React 19 + Tailwind v4 tokens compiled to static CSS bundles with automated visual regression snapshots.",
    stack: ["Next.js", "TypeScript", "Tailwind v4", "Design Tokens"],
    metrics: "99.8 Lighthouse · 14KB Gzipped",
    url: "https://github.com",
  },
  {
    id: "ascii-shader",
    index: "02",
    title: "Monospace Field Engine",
    year: "2025",
    category: "CREATIVE DEV",
    client: "Internal R&D",
    format: "Generative Canvas",
    summary:
      "Real-time ordered Bayer dither and ASCII rasterizer converting geometric compositions into tactile 60fps character matrices.",
    architecture:
      "Pure TypeScript Canvas 2D + Bayer 8×8 matrix loop with zero external WebGL dependencies.",
    stack: ["React", "Canvas 2D", "TypeScript", "Bayer Dither"],
    metrics: "60 FPS · Zero Dependencies",
    url: "https://github.com",
  },
  {
    id: "edge-telemetry",
    index: "03",
    title: "Chrono Edge Telemetry",
    year: "2025",
    category: "SYSTEMS",
    client: "Kinetic Cloud",
    format: "Web Application",
    summary:
      "Serverless observability dashboard for distributed edge workers with high-density tabular layouts inspired by Swiss departure boards.",
    architecture:
      "Static Next.js shell hydrated via edge-cached JSON snapshots and lightweight stream updates.",
    stack: ["Next.js", "Static Export", "Cloudflare", "SVG"],
    metrics: "18ms TTFB · Global CDN",
    url: "https://github.com",
  },
  {
    id: "type-specimen",
    index: "04",
    title: "Grotesk Specimen Archive",
    year: "2024",
    category: "INTERFACE",
    client: "Modular Press",
    format: "Editorial Archive",
    summary:
      "Interactive digital archive celebrating editorial neo-grotesk typography with live kerning, leading, and variable axis inspection tools.",
    architecture:
      "Static MDX-driven catalog with client-side variable font axis controls and SVG specimen export.",
    stack: ["React", "Next.js", "CSS Grid", "SVG"],
    metrics: "42 Specimens · 100% Static",
    url: "https://github.com",
  },
];

export const CERTIFICATES: CertificateItem[] = [
  {
    id: "jhic-2026",
    code: "CERT—01",
    title: "Quarter Finalist — Jagoan Hosting Innovation Competition (JHIC) 2026",
    issuer: "Jagoan Hosting Indonesia · Komdigi · Garuda Spark",
    year: "2026",
    credentialId: "JHIC-2026-WD-31",
    focus: "Web Development Competition · Quarter Finalist (12 Sep 2026)",
    fileUrl: "/certificates/sertifikat-jhic.pdf",
    previewUrl: "/certificates/previews/sertifikat-jhic.png",
  },
  {
    id: "aws-cloud-practitioner",
    code: "CERT—02",
    title: "AWS Cloud Practitioner Essentials",
    issuer: "Amazon Web Services (AWS)",
    year: "2026",
    credentialId: "AWS-CPE-2026-1020",
    focus: "Cloud Computing, AWS Core Services, Security & Architecture (20 Oct 2026)",
    fileUrl: "/certificates/sertifikat-aws.pdf",
    previewUrl: "/certificates/previews/sertifikat-aws.png",
  },
  {
    id: "cisco-cybersecurity",
    code: "CERT—03",
    title: "Introduction to Cybersecurity",
    issuer: "Cisco Networking Academy",
    year: "2026",
    credentialId: "8df6f381-df31-4e16-b550-a92d9b7262ec",
    focus: "Network Security, Cyber Threats, Vulnerabilities & Defense (15 Aug 2026)",
    fileUrl: "/certificates/cisco-introduction-to-cybersecurity.pdf",
    previewUrl: "/certificates/previews/cisco-introduction-to-cybersecurity.png",
  },
  {
    id: "cisco-iot-packet-tracer",
    code: "CERT—04",
    title: "Exploring Internet of Things with Cisco Packet Tracer",
    issuer: "Cisco Networking Academy · SV UGM",
    year: "2026",
    credentialId: "042a143b-9652-4416-80bb-c2b886608928",
    focus: "IoT Simulation, Smart Devices & Network Topology (14 Aug 2026)",
    fileUrl: "/certificates/cisco-exploring-iot-packet-tracer.pdf",
    previewUrl: "/certificates/previews/cisco-exploring-iot-packet-tracer.png",
  },
];

export const CAPABILITIES = [
  {
    index: "01",
    group: "Frontend & Systems",
    items: [
      "Next.js (App Router & Static Export)",
      "React 19 & TypeScript",
      "Design Systems & Tokens",
      "Accessibility (WCAG AAA)",
    ],
  },
  {
    index: "02",
    group: "Creative Dev & ASCII",
    items: [
      "Canvas 2D ASCII Engines",
      "Ordered Bayer Dither",
      "Editorial Typography",
      "Refined Micro-interactions",
    ],
  },
  {
    index: "03",
    group: "Serverless Infra",
    items: [
      "Vercel & Cloudflare Pages",
      "Edge Caching & Global CDN",
      "Zero-Backend Static Sites",
      "Automated CI/CD Audits",
    ],
  },
];

export const GITHUB_USERNAME =
  process.env.NEXT_PUBLIC_GITHUB_USERNAME || "rofiifhabibi";

export const SOCIAL_LINKS = [
  {
    label: "GitHub",
    handle: `@${GITHUB_USERNAME}`,
    href: `https://github.com/${GITHUB_USERNAME}`,
  },
  { label: "X / Twitter", handle: "@rofiif_dev", href: "https://x.com" },
  { label: "LinkedIn", handle: "/in/muhammad-rofiif-arifian", href: "https://linkedin.com" },
  { label: "Read.cv", handle: "/rofiif", href: "https://read.cv" },
];
