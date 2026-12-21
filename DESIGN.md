# DESIGN.md — Portfolio Design System

## 1. Core Identity
- **No Swiss Design**: Do NOT use Swiss Design / International Typographic Style elements, Swiss crosses, 12-column grid overlays, Bauhaus/Crouwel/Brockmann posters, or Swiss red accents.
- **Aesthetic**: Deep Black (`#090a09`) + Emerald/Mint (`#3ecf8e`) + Ordered 8×8 Bayer Dither + Live Canvas ASCII Art (inspired by `select.supabase.com` and volumetric dithered emerald light rays).
- **Architecture**: 100% serverless Next.js static export (`output: "export"`).

## 2. Color Tokens
- Background (`--swiss-paper`): `#090a09`
- Surface (`--swiss-surface`): `#111413`
- Primary Ink (`--swiss-ink`): `#f4f4f5`
- Muted Text (`--swiss-muted`): `#8b9490`
- Accent (`--swiss-accent`): `#3ecf8e`

## 3. Border & Framing Rules
- **ASCII Art Must Be Borderless**: Never wrap `SupabaseAsciiStrip` or `AsciiMiniWidget` in borders (`border`, `border-rule`, `border-y`). They float cleanly on the `#090a09` canvas.
- **Do Not Border Every Element**: Avoid boxing every card or section in `border` lines. Use subtle surface elevation (`bg-surface/50`) and negative space instead.
- **Project Section (`#project`)**: Keep the diagonal poster stage and project details open and borderless—no outer container borders and no boxed ASCII preview frame inside the inspector.

## 4. Layout & Navigation
- **Navbar**: Strictly `HOME`, `ABOUT`, `PROJECT`, `CERTIFICATE`, `CONTACT`.
- **Full-Viewport Sections**: Each primary section (`#home`, `#about`, `#project`, `#certificate`, `#contact`) fills `min-h-[calc(100vh-53px)]` so each section occupies one clean screen before scrolling.
- **Hero (`#home`)**: Side-aligned large display typography on the left (`lg:col-span-8`), badge + CTA on the right (`lg:col-span-4`), `EmeraldRaysBg` (Ordered 8×8 Bayer Dither light rays), and a single 100% full-bleed `SupabaseAsciiStrip` at the bottom.
- **Micro ASCII Widgets (`AsciiMiniWidget`)**: Compact, borderless Canvas ASCII accents (`snake`, `pacman`, `radar`, `signal`) distributed across `#about`, `#project`, `#certificate`, and `#contact`.
- **Footer**: Full-width `RidgelineDitherFooter` using the dark emerald Bayer dither palette.
