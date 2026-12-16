---
name: motionsites-creative
description: "Creative website and restaurant/hospitality template workflow inspired by MotionSites (https://motionsites.ai/templates/restaurant). Use alongside web-harness and hallmark whenever creating a creative website, restaurant, cafe, bakery, or motion-rich brand site, pairing MotionSites template archetypes with NanoBanana 3 (image-generator) bespoke photography and GSAP choreography."
---

# MotionSites Creative & Restaurant Harness

Pair with `web-harness` + `hallmark` for creative, hospitality, and motion-led sites (`https://motionsites.ai/templates/restaurant`).

## 1. Pick One Archetype (in `.harness/direction.md`)
- **Altitude**: Warm spatial/3D-inspired booking & terrace selector.
- **Seoul**: Dark, moody editorial menu with rich food visuals & category tabs.
- **Crumb**: Tactile artisan bakery/craft aesthetic with warm paper tones.
- **Scoop**: Bright interactive product/menu showcase.
- **Sugo**: Immersive fine-dining storytelling with bold editorial serif headings.
- **Frostgate**: Atmospheric seasonal dining with specialized menu nav.

## 2. Core Structure & Motion
- **Palette & Type**: Domain-authentic palette (no generic purple-blue gradients) + expressive display/serif & clean sans (`next/font/google`). Enforce Hallmark Floor (`tokens.css` at `:root`, `overflow-x: clip`, `:focus-visible`, `prefers-reduced-motion: reduce`).
- **Sections**: Full-viewport Hero (≤ 7-word headline, 1-line sub, 1–2 CTAs) → Split Story → Categorized Menu/Catalog tabs → Experience Gallery → Interactive Booking/Action widget → Footer.
- **GSAP**: Use `gsap.context()` + `ScrollTrigger` for entrance reveals, subtle parallax, and interactive hover states.

## 3. NanoBanana 3 (`image-generator`)
Generate only the 2–4 key visible slots (hero, story, signature items) matching `.harness/direction.md`, saved under `public/images/`.
