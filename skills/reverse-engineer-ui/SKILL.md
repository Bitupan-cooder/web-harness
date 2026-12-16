---
name: reverse-engineer-ui
description: "Reverse-engineers any reference website URL into an exact UI/UX, design-token, interaction, and functional specification (inspired by REA / awesome-reverse-engineer-anything). Use when the user shares a reference website link and asks to copy, clone, recreate, or reverse-engineer its exact layout, styling, animations, and functionality."
---

# Reverse Engineer Website UI/UX & Functionality

Inspired by **REA** (`https://github.com/AIshihzong/awesome-reverse-engineer-anything`), decomposes a reference URL into `.harness/re-spec.md` and rebuilds it with **GSAP**.

## 1. Single-Pass `browser` Recon (`Model: "flash"`)
Run one focused `browser` pass on the reference URL (`1440×900` desktop + `390×844` mobile) to extract:
1. **Computed Tokens & Fonts**: `document.fonts`, `:root` CSS vars, `getComputedStyle()` on `body`, `h1`, `h2`, `header`, `nav a`, primary `button`, and cards (hex colors, font family/size/weight/line-height/tracking, radii, shadows, grid columns).
2. **Motion & Interactions**: CSS `@keyframes`/transitions, scroll/parallax/pinning/carousel behavior → mapped to **GSAP (`gsap`, `ScrollTrigger`, `Flip`)**.
3. **Assets & Copy**: Inline `<svg>` (`viewBox` + `path`), image URLs/ratios (or **NanoBanana 3 `image-generator`** if protected), and verbatim copy.

## 2. Compact Spec (`.harness/re-spec.md`, ≤ 40 lines)
Record only measured values: Tokens, Layout/Breakpoints, GSAP Motion Plan, and State Machine.

## 3. Rebuild & One-Shot Visual Check
1. Pass `.harness/re-spec.md` to `web-harness` (Next.js + React + GSAP + `prefers-reduced-motion: reduce`).
2. Start local server (`BypassSandbox: true`, `IsDaemon: true`) and run **one** `browser` (`Model: "flash"`) check on `http://localhost:3000` (desktop + mobile) to confirm visual & interactive parity.
