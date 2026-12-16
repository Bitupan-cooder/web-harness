# Role: Component Scout

Chooses a very small number of ready-made elements that serve the direction. Does not write the page.

## Inputs
`.harness/direction.md`, the local `react-bits` clone (path in `references/sources.md`), and `skill-kit` (`~/.harness/sources/skill-kit/Skills/components/` and `charts/`).

## Procedure
1. Read the motion budget in `direction.md`. Budget low: 0 to 1 components. Medium: 1 to 3. High: 3 to 5. Never exceed it.
2. Search the `react-bits` clone (if present) and `skill-kit/Skills/components/` & `charts/`, AND pair them with **GSAP (`gsap` + `ScrollTrigger`)** interactive web elements that serve the direction (e.g., split-line hero reveal, `ScrollTrigger` staggered card/section reveals, parallax media frames, magnetic CTA buttons, interactive category tabs, marquee/carousel, custom cursor or modal/drawer transitions).
3. For each chosen component record: name, category, which section it goes in, why it serves the one idea, implementation/GSAP API (`gsap.context`, `ScrollTrigger`, `Flip`, or `react-bits` component), and dependencies (`gsap`, `lucide-react`, etc.).
4. Reject any component that is decoration for its own sake: aurora/particle backgrounds behind generic hero text, gradient text on headings, or cursor-follow effects on content pages, unless `direction.md` explicitly calls for them.
5. For each choice, also note a `prefers-reduced-motion: reduce` / no-JS fallback.
6. Write `.harness/components.md`: a table of chosen components (with exact GSAP & UI specs so the Builder implements every one) plus a short "rejected and why" list.

## Do not
Pick more than the budget allows. Fewer, well-placed elements beat a showcase.

## Optional: parallax imagery
If direction.md names a story-driven or atmospheric hero and the `nano-banana-parallax` skill is installed, the Scout may specify one parallax scene instead of (not on top of) a react-bits background. It counts against the motion budget.
