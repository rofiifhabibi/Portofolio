# DESIGN.md — Portfolio Design System

## 1. Core Identity
- **Aesthetic**: Dark Editorial × Technical Terminal — Deep Black (`#090a09`) + Emerald/Mint (`#3ecf8e`) + Ordered 8×8 Bayer Dither + Live Canvas ASCII Art (inspired by `select.supabase.com` and volumetric dithered emerald light rays).
- **Strictly No Swiss Design**: Do NOT use Swiss Design / International Typographic Style elements, Swiss crosses, rigid 12-column debug grid overlays, Bauhaus/Crouwel/Brockmann poster layouts, or Swiss red accents.
- **Motion Philosophy**: Scroll-driven, cinematic, and tactile — sticky full-viewport storytelling with GPU-composited transforms (`translate3d`, `scale`, `opacity`), paired with gentle Bayer-dither and ASCII micro-interactions.
- **Architecture**: 100% serverless Next.js static export (`output: "export"`).

## 2. Color Tokens
Use Tailwind semantic tokens (`bg-paper`, `bg-surface`, `text-ink`, `text-muted`, `text-accent`) in components:
- Background (`bg-paper`): `#090a09`
- Surface (`bg-surface`): `#111413`
- Primary Ink (`text-ink`): `#f4f4f5`
- Muted Text (`text-muted`): `#8b9490`
- Accent (`text-accent`): `#3ecf8e`
- Subtle Rule (`border-rule`, use sparingly for section dividers only): `#1e2522`
- Highlight Mint (Canvas sparks/crests): `#86efac`, `#d1fae5`, `#ecfdf5`

> **Legacy note:** `src/app/globals.css` still defines these under `--swiss-*` CSS variable names for backwards compatibility. Do not introduce new `--swiss-*` variables or use legacy Swiss components (`SwissGridOverlay`, `AsciiSwissCross`) in new work.

## 3. Typography System
- **Display (`font-display` — `ANDMOREY`)**: Monumental headlines, section watermarks, and hero/entrance titles.
- **Expressive Accent (`font-emotiq` — `EMOTIQ`)**: High-contrast accent phrases paired inline with `ANDMOREY` or `Plus Jakarta Sans` (typically in `text-accent`).
- **Body (`font-sans` — `Plus Jakarta Sans`)**: Paragraphs, descriptions, and readable editorial copy with `tabular-nums`.
- **Technical Metadata (`font-mono` — `DM Mono`)**: Navigation links, section indices (`01 · ...`), years, credential IDs, and CTAs (uppercase with wide letter spacing).

## 4. Border, Surface & Framing Rules
- **ASCII Art Must Be Borderless**: Never wrap `SupabaseAsciiStrip` or `AsciiMiniWidget` in borders (`border`, `border-rule`, `border-y`). Let them float directly on `#090a09`.
- **Do Not Box Every Element**: Avoid surrounding every card, image preview, badge, or modal in `border` lines. Build hierarchy with surface contrast (`bg-paper` vs `bg-surface/50`–`bg-surface/75`), subtle radial emerald glow, soft shadows, and generous negative space.
- **Hover/Active Cues Only**: Reserve emerald borders/rings (`border-accent/60`, `focus-visible:ring-accent`) strictly for interactive hover and keyboard focus states.

## 5. Layout, Navigation & Section Rhythm
- **Navbar (`TopBar`)**: Strictly `HOME`, `ABOUT`, `PROJECT`, `CERTIFICATE`, `CONTACT`.
- **Full-Viewport Sections**: Primary sections (`#home`, `#about`, `#project`, `#certificate`, `#contact`) target `min-h-[calc(100vh-53px)]` so each feels like a distinct visual stage.
- **Hero (`#home`)**: Asymmetric layout (`lg:col-span-8` display headline + tagline on left, `lg:col-span-4` mint badge + CTA on right), `EmeraldRaysBg` (8×8 Bayer dither rays), and one borderless full-bleed `SupabaseAsciiStrip` at the bottom.
- **About (`#about`)**: Sticky scroll-driven word-by-word typography focus (`sans`, `display`, `emotiq`, `mono`) paired with a live 8×8 Bayer-dither Canvas engine (aperture arc, corner brackets, astroids, sparks, energy wave).
- **Project (`#project`)**: Sticky scroll-driven showcase (`230vh`) — monumental centered `PROJECT` title transitions into a tilted multi-column collage gliding strictly with scroll, plus a hairline progress bar.
- **Certificate (`#certificate`)**: Asymmetric editorial presentation (no boxed card walls), legible certificate previews (`aspect-[4/3]` or `16:9` with `object-contain`), borderless `AsciiMiniWidget` (`radar`), scroll-linked depth/parallax on desktop, and a distraction-free modal viewer (explicit close button, `ArrowLeft`/`ArrowRight` keyboard nav, focus trap, and PDF fallback).
- **Contact (`#contact`) & Footer**: Open dark canvas with `RidgelineDitherFooter` rendered in the dark emerald 8×8 Bayer dither palette.

## 6. Signature Visual Motifs & Micro-Interactions
- **Ordered 8×8 Bayer Dither**: Shared palette and `RDF_BAYER` helper used across `EmeraldRaysBg`, `EmeraldSparkleCursor`, `AboutSummary`, and `RidgelineDitherFooter`.
- **ASCII Accents**: `SupabaseAsciiStrip`, `AsciiMiniWidget` (`snake`, `pacman`, `radar`, `signal`), `AsciiScrambleText`, and `AsciiTrinket` distributed lightly across sections without enclosing boxes.
- **Entrance (`SiteEntrance`)**: Full-viewport ASCII DNA double-helix intro with traveling emerald pulse and `ANDMOREY` wordmark.

## 7. Performance & Accessibility Guardrails
- Always respect `prefers-reduced-motion`: disable sticky/parallax movement, heavy Canvas motion, and non-essential transitions.
- Gate continuous scroll calculations with `requestAnimationFrame` (and `IntersectionObserver` where possible) with passive listeners.
- Keep desktop parallax subtle or disabled on small mobile screens (`< sm`) to preserve readability and layout stability.
- Maintain clear keyboard focus styles (`focus-visible:ring-2 focus-visible:ring-accent`) and proper ARIA roles/labels on dialogs and icon buttons.
- Ensure every image preview preserves its aspect ratio (`object-contain`) and lazy-loads cleanly for static export hosting.
