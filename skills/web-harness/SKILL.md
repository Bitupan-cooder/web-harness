---
name: web-harness
description: Orchestration harness for building websites and web UIs without AI slop. Runs a fixed pipeline of sub-agents (art director, component scout, builder, slop auditor) that combines the hallmark design skill, the gemini-frontend-design skill, the skill-kit design knowledge layer (577 styles, palettes, typography, patterns, and audit rules), and the react-bits component library. Use this whenever the user asks to make, build, design, redesign, revamp or improve a website, landing page, portfolio, dashboard, web app UI or frontend page, even if they do not mention "harness", "skills" or "design". Also use for "audit this site" or "make this look less AI-generated".
---

# Web Harness

Goal: when the user says "make a website", the output must not look like generic AI output. This skill is the controller. It does not design anything itself; it routes work through specialist roles in order and refuses to skip steps.

## Pipeline (never skip, never reorder)

| # | Role | Brief file | Produces |
|---|------|-----------|----------|
| 0 | Preflight | this file | confirmed skills installed, model profile loaded |
| 1 | Art Director | `agents/art-director.md` | `.harness/direction.md` |
| 2 | Component Scout | `agents/component-scout.md` | `.harness/components.md` |
| 3 | Builder | `agents/builder.md` | the actual site code |
| 4 | Slop Auditor | `agents/slop-auditor.md` | `.harness/audit.md`, fixes, final verdict |

If the environment can run parallel agents (e.g. Antigravity's Agent Manager), run each role as its own agent with only its brief file plus the previous role's output as context. Steps 1 to 4 are sequential because each depends on the last. **Token-efficiency rule:** to avoid burning tokens on redundant context, keep `.harness/direction.md` (≤ 25 lines) and `.harness/components.md` (≤ 20 lines) ultra-compact; for standard/medium builds, combine Step 1 + Step 2 in one planning pass and use `Model: "flash"` for `browser` and `Slop Auditor` checks. Never paste full PRDs or long research into the Builder.

Gate: before starting any role, confirm the previous role's output file exists and is non-empty. If not, stop and run that role first.

## Step 0: Preflight

1. Read `references/model-profile.md` and apply the section matching the model currently running.
2. Check that these skills and local sources are present. If any is missing, tell the user the install command from `references/sources.md` and continue with what exists; do not silently fall back to generic design.
   - `hallmark` (required)
   - `gemini-frontend-design` (recommended)
   - `motionsites-creative` (activate for creative, restaurant, cafe, hospitality, or motion-led brand websites; pairs MotionSites template archetypes with NanoBanana 3 `image-generator` photography and GSAP)
   - `reverse-engineer-ui` (activate when a reference website URL is given; uses the `browser` subagent to extract exact computed tokens, fonts, layout, SVGs, and animations into `.harness/re-spec.md` before rebuilding)
   - `skill-kit` at `~/.harness/sources/skill-kit` (recommended: styles, palettes, typography, patterns, audit rules)
3. **Multi-Subagent Orchestration (On-Demand Only to Save Tokens):** Only invoke extra subagents when needed:
   - `browser` (`Model: "flash"`): Only when a reference URL is given (`reverse-engineer-ui`) and for **one** final desktop/mobile check on `localhost`.
   - `research`: Only when no PRD/reference URL defines the visual direction; skip otherwise.
   - `image-generator` (NanoBanana 3): Only for the 2–4 visible hero/key image slots; reuse or use existing assets when provided.
4. Check for `.harness/` in the project. If present, read the last 3 entries of `.harness/log.json` so this build differs from recent ones. Create the folder if absent.
5. If the user's request has no subject at all ("make a website"), ask one question: what is it for, and who is it for? Otherwise assume and state assumptions in one line.
6. **PRD & Reference Routing:** When given a PRD (pasted, file, or Notion spec), lock all PRD requirements, copy, and flows into `.harness/direction.md` before building. If a reference URL is also given, run `reverse-engineer-ui` first (`.harness/re-spec.md`); if it is a creative, restaurant, or motion-led site (or needs bespoke imagery), pair `motionsites-creative` + NanoBanana 3 (`image-generator`) + **GSAP (`gsap` + `ScrollTrigger`)**.

## Hard rules for every role

- **GSAP Motion Engine:** For any creative, interactive, or motion-led web build (Next.js/React), install and use **`gsap`** (`gsap.context()`, `ScrollTrigger`, timelines, staggered reveals, magnetic/hover micro-interactions) rather than static CSS-only pages, with full `prefers-reduced-motion: reduce` support.
- **Stylish, Trending Typography:** Never default to plain system/Inter-only stacks unless an exact reference site requires it. Art Director must select an intentional, trending pairing (e.g. expressive editorial display/serif + crisp geometric sans + optional mono via `next/font/google` or `@font-face`).
- Hallmark's decisions win over any other source on structure, theme and typography. `skill-kit` provides concrete procedural style rules, verified hex palettes + CSS variables, font pairings, layout patterns, and audit rules so no role guesses; react-bits and demolab inform execution only.
- No default stacks. Inter + purple gradient + three feature cards + centered hero + "Get started" is a failure unless the brief explicitly demands it.
- Real copy only. No lorem ipsum, no "Feature One". If copy is missing, write plausible, specific copy and flag it as placeholder in the handoff.
- Motion needs a reason. Each animated element must answer: what does this help the visitor understand or feel?
- Every build writes a log entry (macrostructure, theme, components used, one-line brief) to `.harness/log.json`.

## Handoff to the user

Finish with: what was built, direction in two sentences, components used and why, audit result (pass/fail per gate group), and any placeholder content. Keep it short.

## Verbs

- "build / make": full pipeline.
- "audit <target>": skip to step 4 only.
- "redesign <target>": pipeline, with the Art Director running hallmark's redesign verb and preserving copy and information architecture.
- "like <URL or screenshot>": Art Director runs hallmark's study verb first, extracting structure, type pairing and colour anchor. Never clone pixels.
