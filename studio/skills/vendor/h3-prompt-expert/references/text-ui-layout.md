# Text, UI, Logo, Typography, And Layout

Use when exact text, UI, HUD, typography, poster, title card, app/website, menu, dashboard, product package, logo, or layout accuracy matters.

## Reference Fit Before New Image

When the user provides a reference image, first evaluate whether it already contains the requested UI/text/layout relationship.

- If it satisfies the need, use the provided reference directly.
- If it partially satisfies the need, state which parts are usable and ask whether to supplement or regenerate.
- If it does not satisfy the need, clearly say it does not meet the required UI/text/layout relationship and ask whether to generate/provide another reference image.

Do not automatically recommend a new reference image when the provided reference already satisfies the user's requirement.

## When To Use Reference-Image-First

Prefer a two-stage workflow when the request contains:

- many exact UI words, menu options, HUD labels, usernames, subtitles, title cards, slogans, buttons
- app/website/dashboard/game menu/software UI/ecommerce page/product landing page/poster/packaging layout
- specific composition, UI hierarchy, character positions, color identity, font style, text placement
- more than 3 exact strings
- a static design frame that should stay stable while animated

## Output Order For Two-Stage Workflow

```text
[Recommended Workflow]
First generate or upload one reference image containing UI, text, and composition, then use it as @Image 1 input for H3.

[Text and Interface Checklist (Single Source of Truth)]
List all text elements that must appear accurately: usernames, buttons, menus, HUD labels, titles, logos/slogans.

[Reference Image Generation Prompt]
Static image prompt: lock only composition, UI layering, text, colors, character/product placement, fonts, and readability.

[H3 Video Prompt]
Explain that @Image 1 serves as the reference for UI, text, composition, and color system; H3 must preserve its structure and text stability, then define timeline, motion effects, audio, and prohibited elements.

[Consistency Validation]
Verify consistency of text, character names, color identity, and layout positions between the reference image prompt and the H3 prompt.
```

## Text Ledger Rules

- Every exact string appears once in the ledger.
- Use quotes around exact strings.
- Reuse the same spelling, capitalization, punctuation, and spacing everywhere.
- If extra readable text is forbidden, write: `Do not show any readable text beyond the checklist.`
- If text should not change, write: `Keep the text unchanged; animate only panels, lighting effects, selected states, and loading bars.`

## H3 Prompt Rule With Reference Image

```text
@Image 1 is a reference image for UI, text, composition, and color system. This content must be interpreted as an image, not reprocessed as text. H3 must maintain stability and clarity in the @Image 1 UI structure, text content, font hierarchy, button positions, color identity, and visual composition. In the video, panels may slide in, buttons may highlight, cursors may click, loading bars may progress, characters may move, and backgrounds may expand, but all checklist text must match @Image 1 exactly without adding any random text.
```

## Negative Constraints

No unreadable UI, random letters, misspellings, duplicated labels, extra menu options, copied official branded interface, layout drift, duplicated cursors, wrong logo, fake brand text, watermark.
