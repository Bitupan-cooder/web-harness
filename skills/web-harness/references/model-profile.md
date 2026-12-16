# Model profiles

Apply the section for the model currently running. Hydrogen means Gemini 4 Hydrogen (`gemini-4-hydrogen`).

## Gemini 4 Hydrogen (Antigravity)
Hydrogen is Google's fast execution model. Carbon and Argon are the frontier models for deep judgment. Antigravity's Orchestrator can switch between them inside one session, and Google paired Hydrogen with the Gemini front end design skill in its own demos.

- **Role mapping.** If Orchestrator or multiple models are available: Art Director on Carbon or Argon (design judgment is the hard part), Scout, Builder and Auditor on Hydrogen. If only Hydrogen is available, run the Art Director at the `xhigh` thinking level and the rest at `high` (the default).
- **Fast models skip steps.** Hydrogen follows instructions closely but finishes quickly, so enforce the gates: a role may not start until the previous role's output file exists and is non-empty. If missing, stop and run the earlier role.
- **Use its parallel reads.** It batches file reads and searches natively, so the Art Director can grep `skill-kit` (`styles/`, `palettes/`, `typography/`, `patterns/`) and the Scout can grep `react-bits` and `skill-kit` (`components/`, `charts/`) in one pass instead of one by one.
- **Ground design decisions in `skill-kit`.** Hydrogen performs best when given concrete procedural rules, hex tables, and CSS variables rather than abstract style adjectives. Have the Art Director cite exact `skill-kit` file paths in `direction.md` so the Builder reads only those files and writes `tokens.css` directly from them, and have the Slop Auditor cross-check `skill-kit/Skills/rules/`.
- **Keep prompts to the brief files.** Give each role only its brief and the previous output; do not paste long research into the Builder.

## Gemini models, general

- Use the `gemini-frontend-design` skill: google-gemini/demolab says it was drafted to get the best out of Gemini 4 models for frontend design.
- Gemini tends to over-polish: heavy gradients, glassmorphism, too many animated sections. Enforce the motion budget strictly.
- Ask it to write tokens.css before any markup, and to quote direction.md's "3 things this must not look like" in its plan.
- Prefer one file per section for large pages so edits stay targeted.

## Claude models
- Hallmark is native here; invoke by name.
- Claude tends to converge on the same centered-hero layout. The log check in Preflight matters most.

## Unknown or other models
- Run the pipeline unchanged. Add a one-line self-critique at the end of each role: "what is the most generic thing I just produced?"

## TODO (user)
- [ ] Note any Hydrogen quirks you see while using the harness
- [ ] Add examples of past output you disliked so they can become explicit anti-patterns here
