# OVRA — Component Scout

## Motion Budget Check
- **Budget:** `medium` (1 to 3 animated/interactive components).
- **Local `react-bits` status:** `~/.harness/sources/react-bits` is not cloned locally (`git clone --depth 1 https://github.com/DavidHDev/react-bits.git ~/.harness/sources/react-bits`). Implementing clean, zero-dependency React + CSS equivalents of the React Bits **TiltedCard** and **SpotlightCard** components wired directly to OVRA's `ovra.css` tokens.

---

## Chosen Components (1 of 3 allowed)

| Name | Category | Section | Why it serves the one idea | Install / Implementation | Dependencies | Reduced-Motion / No-JS Fallback |
|---|---|---|---|---|---|---|
| **OvraKitBuilder (React Bits `TiltedCard` + `SpotlightCard` Studio)** | Interactive E-Commerce Configurator | Section 5B (between Shop Grid and Fabric Engineering) | Turns React Bits' tactile 3D pointer-tilt (`TiltedCard`) and cursor-tracked radial glow (`SpotlightCard`) into a 3-slot Winter Kit Builder (Top Layer, Bottoms, Accessory) with piece cycling, size chips, and live 15% bundle savings. | Custom TypeScript component `src/components/OvraKitBuilder.tsx` + scoped `.ovra-kit-*` styles in `src/app/ovra.css` using `transform: perspective(900px) rotateX(...) rotateY(...)` and CSS custom properties `--spot-x` / `--spot-y`. | None (React state + pointer events + CSS `transform`/`opacity`) | Under `prefers-reduced-motion: reduce`, 3D tilt and spotlight transitions are disabled (`transform: none`, `transition: none`). All 3 kit slots, prices, and Add Kit CTA remain visible and usable without pointer hover. |

---

## Rejected and Why

- **Aurora / Particles / Iridescence Backgrounds (React Bits):** Rejected as decoration for its own sake; would clash with OVRA's `#EFE6F1` / `#F4EEF6` violet editorial panels.
- **Circular Gallery / Dome Gallery (React Bits):** Rejected because OVRA already has a 3D spring Runway Stage (`OvraRunwaySection.tsx`); adding another 3D gallery would duplicate navigation rather than add e-commerce utility.
- **Magnet / Splash Cursor (React Bits):** Rejected per `direction.md` and `component-scout.md` to avoid cursor noise on a shopping configurator.
