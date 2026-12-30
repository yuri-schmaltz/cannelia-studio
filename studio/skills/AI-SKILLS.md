# H3 Studio — AI Skills Hub

Compiled November 23, 2026. This is the starting point for AI agents using H3 Studio:

- [H3 Studio Production](h3-studio-production/SKILL.md) — local production, reference preparation, Director, Motion, Continuum, quality comparisons, and troubleshooting.
- [H3 Studio Authoring](h3-studio-authoring/SKILL.md) — film planning and JSON authoring.
- [H3 Prompt Writing](../prompts/h3_skill/SKILL.md) — MiniMax H3 prompt formats.

This package brings together local production, reference preparation, Director, Motion, Continuum, quality comparison, and troubleshooting workflows. Decisions and ideas from related conversations are attributed to their sources.

## Which file should I use?

- **Before preparing a film, storyboard, or shot list:** [Cinematography guide](h3-studio-production/references/cinematography.md). Start with the decision order and final checklist, then read only the relevant technique. It covers framing, lenses, movement, axis, coverage, lighting, sound, and editing together.
- **Angles, multiple setups, or shot lists:** [Shot coverage rules](h3-studio-production/references/shot-coverage.md). The same five-line structure applies to a normal prompt and a Continuum section.
- [Workspaces and correct usage](h3-studio-production/references/workspaces.md): Scene/Director, H3 Image character references, FaceSwap vs. Character Swap, and music.
- [Local preferences and common mistakes](h3-studio-production/references/local-profile.md): actual app paths, Draft/quality, five-second sections, queue handling, and film preservation.
- [Prompt writing](h3-studio-production/references/prompt-design.md): input types, camera, dialogue, and audio fields.
- [Continuity](h3-studio-production/references/continuity.md): characters, wardrobe, locations, and continuation chains.
- [Craft process videos](h3-studio-production/references/craft-process.md): benches, workshops, and hand-built processes. Read before writing this kind of work for Director, Scene, or Cinema.
- [Production recipes](h3-studio-production/references/recipes.md): bushcraft, mechanical transformations, drama, and educational videos. Craft-process rules are in the guide above.
- [Ideas and status](h3-studio-production/references/ideas.md): priorities, local Director/Rewrite, music stems, games, the community library, and limited or abandoned experiments.
- [Sources](h3-studio-production/references/sources.md): conversations and files reviewed, plus review limitations.
- [Runtime](h3-studio-production/references/runtime.md) and [evaluation](h3-studio-production/references/evaluation.md): discover the live API, record jobs, and verify output.

## Relationship to other skills

**Running production:** use the `h3-studio-production` package above. It checks the running app and actual settings.

**Screenplays and importable JSON:** use [h3-studio-authoring](h3-studio-authoring/SKILL.md). Use the [standard](../schemas/h3-cinema-v1.example.json) or [seamless](../schemas/h3-cinema-seamless-v1.example.json) schema with its camera and scene conventions.

**Model prompt formats:** use [H3 Prompt Writing](../prompts/h3_skill/SKILL.md). The Base and Ref2VA guides are not interchangeable.

**Genres and visual language:** use the [current catalog](catalog.json) and the science-fiction, advertising, title, micro-expression, music video, drawing/live action, and 3D short-film packages under `vendor/`. These do not authorize external services; existing workflows are preserved.

## Short instruction for another AI

> Read `studio/skills/h3-studio-production/SKILL.md` first, then open only references relevant to the task. For multiple camera setups, shot lists, or sequences of cinematic angles, also read `studio/skills/h3-studio-production/references/shot-coverage.md`. Do not treat plans as implemented features. For production, verify the running Studio and API schema; preserve the active film and queue. Apply the requested preset, including its LoRA, and verify the settings actually used in the job record.

This package is portable for AI agents that can read files. The personal Codex copy of `h3-studio-production` was also updated; automatic discovery on another system depends on that system's skill installation. This compilation is not automatically injected into the app's internal LLM prompt.
