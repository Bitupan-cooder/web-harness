# Try the Look. — Runway & Web-Harness AI Setup

Next.js + React + TypeScript + GSAP e-commerce showcase (**Try the Look. — Runway**), built and orchestrated with the **`/web-harness`** multi-agent design & engineering pipeline.

---

## Included AI Skills & Instruction Setup

This repository includes the portable AI skill definitions under `skills/` (mirrored from `~/.agents/skills/`):

| Skill | Purpose | Path |
|---|---|---|
| **`web-harness`** | 4-role sequential pipeline (`Art Director` → `Component Scout` → `Builder` → `Slop Auditor`) with PRD routing, GSAP motion engine, trending typography, and token-saving execution rules. | [skills/web-harness/SKILL.md](skills/web-harness/SKILL.md) |
| **`motionsites-creative`** | Restaurant, hospitality, and creative brand templates (*Altitude*, *Seoul*, *Crumb*, *Scoop*, *Sugo*, *Frostgate*) paired with NanoBanana 3 (`image-generator`) photography and GSAP choreography. | [skills/motionsites-creative/SKILL.md](skills/motionsites-creative/SKILL.md) |
| **`reverse-engineer-ui`** | REA-inspired single-pass `browser` recon for reference URLs: extracts `document.fonts`, `:root` tokens, `getComputedStyle()`, inline SVGs, and animations into `.harness/re-spec.md`, then verifies `localhost` side-by-side. | [skills/reverse-engineer-ui/SKILL.md](skills/reverse-engineer-ui/SKILL.md) |

### Required Companion Skills

Install the Hallmark design floor & Gemini frontend skills globally so `web-harness` can enforce all quality gates:

```bash
# Hallmark (required design floor & sloplint gates)
npx skills add nutlope/hallmark -g

# Gemini Frontend Design (recommended)
npx skills add google-gemini/demolab --skill gemini-frontend-design -g
```

### Installing the Included Skills Locally

Copy `skills/*` into your global Antigravity / agent skills directory (`~/.agents/skills/`):

```powershell
# Windows PowerShell
Copy-Item -Path .\skills\* -Destination "$env:USERPROFILE\.agents\skills\" -Recurse -Force
```

```bash
# macOS / Linux
cp -r ./skills/* ~/.agents/skills/
```

---

## How the `/web-harness` Pipeline Works

1. **Preflight & PRD / Reference Routing**
   - Reads your PRD or prompt and locks requirements, copy, and flows.
   - If a **reference URL** is provided, **`reverse-engineer-ui`** runs a single-pass `browser` (`flash`) inspection and writes `.harness/re-spec.md`.
   - For **creative / restaurant / motion-led** sites, **`motionsites-creative`** + **NanoBanana 3 (`image-generator`)** activate.
2. **Art Director (`hallmark` + `research`)**
   - Selects macrostructure, theme, **stylish trending typography** (`next/font/google` / `@font-face`), `:root` color tokens, and a **GSAP** motion budget in `.harness/direction.md` (≤ 25 lines).
3. **Component Scout**
   - Selects interactive UI elements and **GSAP (`gsap`, `ScrollTrigger`, `Flip`)** choreography in `.harness/components.md` (≤ 20 lines) with `prefers-reduced-motion: reduce` fallbacks.
4. **Builder**
   - Writes `tokens.css` first, generates bespoke photography via **NanoBanana 3** when needed, and implements the Next.js + React + GSAP app.
5. **Slop Auditor & Live QA**
   - Verifies **Hallmark Floor** rules (`overflow-x: clip`, `:focus-visible`, zero `transition: all`, no animated `width`/`height`/`top`/`left`), runs `npm run lint` + `npm run build`, checks `localhost` via `browser`, writes `.harness/audit.md`, and logs the build to `.harness/log.json`.

### Usage Examples

- **With a PRD:** `/web-harness Build this SaaS landing page from the attached PRD using Next.js and GSAP.`
- **With a Reference Website:** `/web-harness Reverse-engineer https://example.com and rebuild its exact UI/UX, animations, and interactions.`
- **Creative / Restaurant Site:** `/web-harness Create an editorial restaurant website using motionsites-creative and NanoBanana 3.`
- **Push to Figma:** Add `/figma-use` to export tokens, reusable components, and screens to Figma.

---

## Running the Next.js App Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
