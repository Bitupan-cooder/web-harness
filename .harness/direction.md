# OVRA — Custom Kit Builder (Art Direction)

## Audience & purpose
- **Audience:** Athletic streetwear shoppers browsing the OVRA Orchid Winter Drop who want to mix-and-match tops, bottoms, and cold-weather accessories into a coordinated kit.
- **Purpose:** Add a tactile, conversion-focused "Build Your Winter Kit" e-commerce configurator inside the existing violet OVRA storefront, driving 3-piece bundle add-to-bag with live 15% kit savings.

## Macrostructure & theme
- **Macrostructure:** Modular 3-Slot Kit Configurator integrated into the existing OVRA Editorial Lookbook & Shop flow (distinct from Runway Split Stage-and-Rail and Tea Town Catalogue).
- **Theme:** Existing OVRA Violet / Orchid Editorial (`--bezel: #EFE6F1`, `--panel: #F4EEF6`, `--sky-top: #E4D0EA`, `--ink: #26132A`, `--muted: #6E5873`, `--pill: #2D1833`, `--line: #C9B6CF`).

## Type pairing & colour anchor
- **Typography:** `Archivo` (variable 100–900, already loaded in `src/app/ovra.css`).
- **Colour anchor:** Violet Bezel `#EFE6F1`, Panel `#F4EEF6`, Deep Ink `#26132A`, Muted Plum `#6E5873`, Accent Pill `#2D1833`, Hairline `#C9B6CF`, Orchid Glow `rgba(182, 139, 196, 0.28)`.

## skill-kit references
- **Style:** `C:\Users\Bitupan Deka\.harness\sources\skill-kit\Skills\styles\luxury-refined.md`
- **Palette:** `C:\Users\Bitupan Deka\.harness\sources\skill-kit\Skills\palettes\e-commerce-luxury.md`
- **Typography:** `C:\Users\Bitupan Deka\.harness\sources\skill-kit\Skills\typography\editorial-classic.md`
- **Pattern:** `C:\Users\Bitupan Deka\.harness\sources\skill-kit\Skills\patterns\interactive-product-demo.md`

## The one idea
- **Interactive 3-Slot Winter Kit Studio:** Three tactile, React Bits-inspired 3D-tilted spotlight cards (Layer, Bottoms, Accessory) with inline piece-swapping, size chips, and a live 15%-off bundle summary bar.

## Motion budget
- **Budget:** Medium (1 to 3 components).
- **Allowed:** Pointer-driven 3D perspective tilt + radial orchid spotlight on the 3 kit-builder cards, plus smooth `transform`/`opacity` state transitions—strictly guarded by `prefers-reduced-motion: reduce`.

## 3 things this site must not look like
1. A generic SaaS pricing table or 3-column feature card grid.
2. A neon cyberpunk or dark-mode-only widget that clashes with OVRA's soft `#EFE6F1` / `#F4EEF6` violet surfaces.
3. A cluttered discount-marketplace widget with fake countdown timers or invented stock counters.
