# Sources

| Source | Role in harness | Install |
|--------|----------------|---------|
| nutlope/hallmark | Direction, theme, macrostructure, audit | `npx skills add nutlope/hallmark -g` |
| google-gemini/demolab (gemini-frontend-design) | Model-specific frontend rules for Gemini | `npx skills add google-gemini/demolab --skill gemini-frontend-design -g` or `agy plugin install https://github.com/google-gemini/demolab` |
| google-gemini/demolab (deep-research) | Optional: research a client or topic before the brief | `npx skills add google-gemini/demolab --skill deep-research -g` |
| google-gemini/demolab (nano-banana-parallax) | Optional: parallax imagery for hero or story sections, only when direction.md calls for it | `npx skills add google-gemini/demolab --skill nano-banana-parallax -g` |
| DavidHDev/react-bits | Component library for the Scout | local clone, see below |
| Youmair/skill-kit | Design knowledge layer (577 styles, palettes, typography, patterns, audit rules) | local clone, see below |

## Installing all of demolab at once

- Antigravity: `agy plugin install https://github.com/google-gemini/demolab` (brings all three skills)
- Claude Code only: `/plugin marketplace add google-gemini/demolab` then `/plugin install demolab@demolab`

## react-bits local clone

The Scout greps this folder; it is not a skill.

```
git clone --depth 1 https://github.com/DavidHDev/react-bits.git ~/.harness/sources/react-bits
```

Per-component install commands differ by variant (JS or TS, CSS or Tailwind). Use the command shown on the component's page at reactbits.dev rather than guessing it.

## skill-kit local clone

577 enriched design skill files across 9 categories (`Skills/styles/`, `palettes/`, `typography/`, `patterns/`, `rules/`, `workflows/`, `charts/`, `components/`, `commands/`). Not a single `SKILL.md` — agents grep or read specific files as needed.

```
git clone --depth 1 https://github.com/Youmair/skill-kit.git ~/.harness/sources/skill-kit
```

Quick discovery:
- Browse `~/.harness/sources/skill-kit/_MOC.md` for categories and platform indexes.
- Grep by keyword or frontmatter across `Skills/styles/*.md`, `Skills/palettes/*.md`, `Skills/typography/*.md`, `Skills/patterns/*.md`, and `Skills/rules/*.md`.
- Note: 36 files (from `designmd.ai`) carry `license: CC-BY-SA` and `composable: false` in frontmatter; check license if redistributing.

## Hallmark notes
- Hallmark keeps its own memory in `.hallmark/log.json`. The harness keeps `.harness/log.json`. Both are fine; the harness one also records components used.
- If `npx skills add` does not place hallmark where Antigravity looks, copy the folder into `.agent/skills/hallmark/` (project) or the global skills folder.
